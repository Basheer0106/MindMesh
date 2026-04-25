import Common "common";

module {
  public type AskMode = {
    #syllabus : { subject : Text };
    #youtube : { sessionKey : Text };
  };

  public type AskResponse = {
    answer : Text;
    sourceChunks : [Text];
  };

  public type YoutubeSession = {
    sessionKey : Text;
    videoUrl : Text;
    transcript : Text;
    summary : ?Text;
    keyPoints : [Text];
    createdAt : Common.Timestamp;
  };
};
