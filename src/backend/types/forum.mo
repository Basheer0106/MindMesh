import Common "common";

module {
  public type Reply = {
    replyText : Text;
    repliedAt : Common.Timestamp;
  };

  public type Doubt = {
    id : Common.DoubtId;
    text : Text;
    subject : Text;
    postedAt : Common.Timestamp;
    upvoteCount : Nat;
    replies : [Reply];
  };

  public type DoubtPage = {
    doubts : [Doubt];
    total : Nat;
  };
};
