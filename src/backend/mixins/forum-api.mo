import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import ForumLib "../lib/forum";
import AuthLib "../lib/auth";
import ForumTypes "../types/forum";
import AuthTypes "../types/auth";
import Common "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  userProfiles : Map.Map<Common.UserId, AuthTypes.UserProfile>,
  doubts : List.List<ForumLib.DoubtInternal>,
) {
  var nextDoubtId : Nat = 1;
  public shared ({ caller }) func postDoubt(text : Text, subject : Text) : async ForumTypes.Doubt {
    // Allow anonymous posting — no principal stored (anonymous doubt forum)
    let doubt = ForumLib.postDoubt(doubts, nextDoubtId, text, subject);
    nextDoubtId += 1;
    doubt.toPublic();
  };

  public query func listDoubts(page : Nat, pageSize : Nat) : async ForumTypes.DoubtPage {
    ForumLib.listDoubtsPaged(doubts, page, pageSize);
  };

  public shared ({ caller }) func upvoteDoubt(doubtId : Common.DoubtId) : async Bool {
    if (caller.isAnonymous()) {
      Runtime.trap("Login required to upvote");
    };
    ForumLib.upvoteDoubt(doubts, doubtId, caller);
  };

  public shared ({ caller }) func replyToDoubt(doubtId : Common.DoubtId, replyText : Text) : async Bool {
    if (not AuthLib.isTeacher(userProfiles, caller)) {
      Runtime.trap("Unauthorized: Only teachers can reply to doubts");
    };
    ForumLib.addReply(doubts, doubtId, replyText);
  };

  public query func getDoubt(doubtId : Common.DoubtId) : async ?ForumTypes.Doubt {
    ForumLib.getDoubt(doubts, doubtId);
  };
};
