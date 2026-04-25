import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Array "mo:core/Array";
import AccessControl "mo:caffeineai-authorization/access-control";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import RagLib "../lib/rag";
import MaterialsLib "../lib/materials";
import AuthLib "../lib/auth";
import RagTypes "../types/rag";
import MaterialTypes "../types/materials";
import AuthTypes "../types/auth";
import Common "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  userProfiles : Map.Map<Common.UserId, AuthTypes.UserProfile>,
  materials : List.List<MaterialTypes.Material>,
  chunks : List.List<MaterialTypes.Chunk>,
  youtubeSessions : Map.Map<Text, RagTypes.YoutubeSession>,
) {
  // Stable var for OpenAI API key
  var openAIKey : Text = "";

  public shared ({ caller }) func setOpenAIKey(key : Text) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized");
    };
    openAIKey := key;
  };

  // Required transform function for http-outcalls
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // Internal: call OpenAI chat completions
  func callOpenAIChat(systemPrompt : Text, userMessage : Text) : async Text {
    let body = "{\"model\":\"gpt-4o-mini\",\"messages\":[{\"role\":\"system\",\"content\":" # jsonEscapeString(systemPrompt) # "},{\"role\":\"user\",\"content\":" # jsonEscapeString(userMessage) # "}],\"max_tokens\":1000}";
    let headers : [OutCall.Header] = [
      { name = "Authorization"; value = "Bearer " # openAIKey },
      { name = "Content-Type"; value = "application/json" },
    ];
    await OutCall.httpPostRequest("https://api.openai.com/v1/chat/completions", headers, body, transform);
  };

  // Internal: call YouTube transcript service via RapidAPI or public endpoint
  func fetchYoutubeTranscript(videoUrl : Text) : async Text {
    // Extract video ID from URL
    let videoId = extractVideoId(videoUrl);
    let url = "https://youtube-transcript3.p.rapidapi.com/api/transcript?videoId=" # videoId;
    let headers : [OutCall.Header] = [
      { name = "Content-Type"; value = "application/json" },
    ];
    await OutCall.httpGetRequest(url, headers, transform);
  };

  // Helper: extract video ID from YouTube URL
  func extractVideoId(url : Text) : Text {
    // Handle youtu.be/VIDEO_ID
    if (url.contains(#text "youtu.be/")) {
      let parts = url.split(#text "youtu.be/");
      var id = "";
      var first = true;
      for (part in parts) {
        if (not first) {
          // take up to '?' or end
          let qparts = part.split(#text "?");
          var gotFirst = false;
          for (qp in qparts) {
            if (not gotFirst) { id := qp; gotFirst := true };
          };
        };
        first := false;
      };
      id
    }
    // Handle ?v=VIDEO_ID
    else if (url.contains(#text "v=")) {
      let parts = url.split(#text "v=");
      var id = "";
      var first = true;
      for (part in parts) {
        if (not first) {
          let qparts = part.split(#text "&");
          var gotFirst = false;
          for (qp in qparts) {
            if (not gotFirst) { id := qp; gotFirst := true };
          };
        };
        first := false;
      };
      id
    } else {
      url // fallback: treat as raw video ID
    }
  };

  // Helper: JSON-escape a string
  func jsonEscapeString(s : Text) : Text {
    "\"" # s.replace(#text "\\", "\\\\").replace(#text "\"", "\\\"").replace(#text "\n", "\\n").replace(#text "\r", "\\r") # "\"";
  };

  // Helper: extract simple text answer from OpenAI JSON response
  // The response is a raw JSON string tunnelled to the frontend for parsing
  // but for the fallback path we try a simple extraction
  func extractAnswerFromResponse(response : Text) : Text {
    // Look for content field: "content":"..."
    if (response.contains(#text "\"content\":\"")) {
      let parts = response.split(#text "\"content\":\"");
      var answer = "";
      var first = true;
      for (part in parts) {
        if (not first and answer == "") {
          // find closing quote (not escaped)
          var result = "";
          var i = 0;
          let chars = part.toArray();
          var done = false;
          while (i < chars.size() and not done) {
            if (chars[i] == '\"') {
              done := true;
            } else if (chars[i] == '\\' and i + 1 < chars.size()) {
              // skip escaped char
              i += 1;
              result #= Text.fromChar(chars[i]);
            } else {
              result #= Text.fromChar(chars[i]);
            };
            i += 1;
          };
          answer := result;
        };
        first := false;
      };
      answer
    } else {
      response
    }
  };

  // Helper: find relevant transcript segment by keyword overlap
  func findRelevantSegment(transcript : Text, question : Text) : ?Text {
    let qWordArr = question.toLower().split(#text " ");

    // Split transcript into sentences/segments
    let sentences = transcript.split(#text ". ");
    var bestScore = 0;
    var bestSegment : ?Text = null;

    for (sentence in sentences) {
      let lower = sentence.toLower();
      var score = 0;
      for (word in qWordArr) {
        if (word.size() > 3 and textContains(lower, word)) {
          score += 1;
        };
      };
      if (score > bestScore) {
        bestScore := score;
        bestSegment := ?sentence;
      };
    };

    if (bestScore > 0) { bestSegment } else { null };
  };

  // Helper: check if haystack contains needle as substring
  func textContains(haystack : Text, needle : Text) : Bool {
    if (needle.size() == 0) { return true };
    if (needle.size() > haystack.size()) { return false };
    let hArr = haystack.toArray();
    let nArr = needle.toArray();
    let hLen = hArr.size();
    let nLen = nArr.size();
    var i = 0;
    while (i + nLen <= hLen) {
      var match = true;
      var j = 0;
      while (j < nLen and match) {
        if (hArr[i + j] != nArr[j]) { match := false };
        j += 1;
      };
      if (match) { return true };
      i += 1;
    };
    false;
  };

  public shared ({ caller }) func askSyllabus(
    question : Text,
    subject : Text,
    queryEmbedding : [Float],
  ) : async RagTypes.AskResponse {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized");
    };
    if (openAIKey == "") {
      Runtime.trap("OpenAI API key not configured");
    };

    // Perform similarity search
    let topChunks = MaterialsLib.similaritySearch(chunks, queryEmbedding, ?subject, materials, 5);

    // Filter by 0.7 threshold
    let relevantChunks = topChunks.filter(func(sc : MaterialTypes.SimilarChunk) : Bool { sc.similarity >= 0.7 });

    if (relevantChunks.size() == 0) {
      return {
        answer = "This topic is not available in the uploaded syllabus.";
        sourceChunks = [];
      };
    };

    let contextTexts = relevantChunks.map(func(sc) { sc.chunk.chunkText });
    let systemPrompt = RagLib.buildSystemPrompt(contextTexts, "syllabus");
    let rawResponse = await callOpenAIChat(systemPrompt, question);
    let answer = extractAnswerFromResponse(rawResponse);

    {
      answer;
      sourceChunks = contextTexts;
    };
  };

  public shared ({ caller }) func fetchAndStoreTranscript(
    sessionKey : Text,
    videoUrl : Text,
  ) : async RagTypes.YoutubeSession {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized");
    };
    let transcript = await fetchYoutubeTranscript(videoUrl);
    RagLib.storeYoutubeSession(youtubeSessions, sessionKey, videoUrl, transcript);
  };

  public shared ({ caller }) func generateYoutubeSummary(sessionKey : Text) : async RagTypes.YoutubeSession {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized");
    };
    if (openAIKey == "") {
      Runtime.trap("OpenAI API key not configured");
    };
    switch (youtubeSessions.get(sessionKey)) {
      case null { Runtime.trap("Session not found") };
      case (?session) {
        // Truncate transcript to ~3000 chars to stay within token limits
        let transcriptSnippet = if (session.transcript.size() > 3000) {
          let charArr = session.transcript.toArray();
          let sliced = charArr.sliceToArray(0, 3000);
          Text.fromArray(sliced)
        } else {
          session.transcript
        };

        let prompt = "Please provide: 1) A 3-sentence summary, and 2) 5 key bullet points. Format your response as JSON: {\"summary\": \"...\", \"keyPoints\": [\"...\", ...]}";
        let systemPrompt = "You are a helpful assistant. Summarize the following video transcript.\n\nTranscript:\n" # transcriptSnippet;
        let rawResponse = await callOpenAIChat(systemPrompt, prompt);

        // Parse summary and key points from response (best-effort)
        let (summary, keyPoints) = parseSummaryResponse(rawResponse);
        RagLib.updateSessionSummary(youtubeSessions, sessionKey, summary, keyPoints);

        switch (youtubeSessions.get(sessionKey)) {
          case null { Runtime.trap("Session not found after update") };
          case (?updated) { updated };
        };
      };
    };
  };

  // Simple parser for summary JSON response
  func parseSummaryResponse(response : Text) : (Text, [Text]) {
    // Try to extract summary field
    let summaryText = if (response.contains(#text "\"summary\"")) {
      let parts = response.split(#text "\"summary\":");
      var s = "";
      var first = true;
      for (part in parts) {
        if (not first and s == "") {
          // skip whitespace and quote
          let trimmed = part.trimStart(#text " ").trimStart(#text "\"");
          let charArr = trimmed.toArray();
          let endIdx = charArr.findIndex(func(c) { c == '\"' });
          switch (endIdx) {
            case (?idx) {
              s := Text.fromArray(charArr.sliceToArray<Char>(0, idx));
            };
            case null { s := trimmed };
          };
        };
        first := false;
      };
      s
    } else {
      extractAnswerFromResponse(response)
    };

    // For key points, return empty array — frontend will parse from raw JSON if needed
    (summaryText, []);
  };

  public shared ({ caller }) func askYoutube(
    question : Text,
    sessionKey : Text,
  ) : async RagTypes.AskResponse {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized");
    };
    if (openAIKey == "") {
      Runtime.trap("OpenAI API key not configured");
    };
    switch (youtubeSessions.get(sessionKey)) {
      case null { Runtime.trap("Session not found") };
      case (?session) {
        let relevantSegment = findRelevantSegment(session.transcript, question);
        switch (relevantSegment) {
          case null {
            return {
              answer = "This information is not present in the video.";
              sourceChunks = [];
            };
          };
          case (?segment) {
            let systemPrompt = RagLib.buildSystemPrompt([segment], "youtube");
            let rawResponse = await callOpenAIChat(systemPrompt, question);
            let answer = extractAnswerFromResponse(rawResponse);
            {
              answer;
              sourceChunks = [segment];
            };
          };
        };
      };
    };
  };

  public shared ({ caller }) func clearYoutubeSession(sessionKey : Text) : async () {
    RagLib.clearSession(youtubeSessions, sessionKey);
  };

  public query ({ caller }) func getYoutubeSession(sessionKey : Text) : async ?RagTypes.YoutubeSession {
    RagLib.getYoutubeSession(youtubeSessions, sessionKey);
  };
};
