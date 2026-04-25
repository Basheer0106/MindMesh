import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Types "../types/rag";
import Common "../types/common";

module {
  public func storeYoutubeSession(
    sessions : Map.Map<Text, Types.YoutubeSession>,
    sessionKey : Text,
    videoUrl : Text,
    transcript : Text,
  ) : Types.YoutubeSession {
    let session : Types.YoutubeSession = {
      sessionKey;
      videoUrl;
      transcript;
      summary = null;
      keyPoints = [];
      createdAt = Time.now();
    };
    sessions.add(sessionKey, session);
    session;
  };

  public func getYoutubeSession(
    sessions : Map.Map<Text, Types.YoutubeSession>,
    sessionKey : Text,
  ) : ?Types.YoutubeSession {
    sessions.get(sessionKey);
  };

  public func clearSession(
    sessions : Map.Map<Text, Types.YoutubeSession>,
    sessionKey : Text,
  ) : () {
    sessions.remove(sessionKey);
  };

  public func updateSessionSummary(
    sessions : Map.Map<Text, Types.YoutubeSession>,
    sessionKey : Text,
    summary : Text,
    keyPoints : [Text],
  ) : () {
    switch (sessions.get(sessionKey)) {
      case null { Runtime.trap("Session not found") };
      case (?s) {
        sessions.add(sessionKey, { s with summary = ?summary; keyPoints });
      };
    };
  };

  public func buildSystemPrompt(context : [Text], mode : Text) : Text {
    let contextText = if (context.size() == 0) {
      "(No context provided)"
    } else {
      var joined = "";
      var i = 0;
      while (i < context.size()) {
        if (i > 0) { joined #= "\n\n" };
        joined #= context[i];
        i += 1;
      };
      joined
    };
    "You are an AI assistant for a learning platform. Answer ONLY using the provided context. Do not use any external knowledge. If the answer cannot be found in the context, say so clearly.\n\nMode: " # mode # "\n\nContext:\n" # contextText;
  };
};
