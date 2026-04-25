import List "mo:core/List";
import Iter "mo:core/Iter";
import Set "mo:core/Set";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Types "../types/forum";
import Common "../types/common";

module {
  public type DoubtInternal = {
    id : Common.DoubtId;
    text : Text;
    subject : Text;
    postedAt : Common.Timestamp;
    upvotedBy : Set.Set<Principal>;
    replies : List.List<Types.Reply>;
  };

  public func postDoubt(
    doubts : List.List<DoubtInternal>,
    nextId : Nat,
    text : Text,
    subject : Text,
  ) : DoubtInternal {
    let doubt : DoubtInternal = {
      id = nextId;
      text;
      subject;
      postedAt = Time.now();
      upvotedBy = Set.empty<Principal>();
      replies = List.empty<Types.Reply>();
    };
    doubts.add(doubt);
    doubt;
  };

  public func listDoubtsPaged(
    doubts : List.List<DoubtInternal>,
    page : Nat,
    pageSize : Nat,
  ) : Types.DoubtPage {
    let total = doubts.size();
    // Sort by upvote count descending using Iter.sort
    let sorted = doubts.values().sort(func(a : DoubtInternal, b : DoubtInternal) : { #less; #equal; #greater } {
      let ca = a.upvotedBy.size();
      let cb = b.upvotedBy.size();
      if (ca > cb) { #less }
      else if (ca < cb) { #greater }
      else { #equal }
    });

    let start = page * pageSize;
    let result = List.empty<Types.Doubt>();
    var i = 0;
    for (d in sorted) {
      if (i >= start and i < start + pageSize) {
        result.add(toPublic(d));
      };
      i += 1;
    };
    { doubts = result.toArray(); total };
  };

  public func upvoteDoubt(
    doubts : List.List<DoubtInternal>,
    doubtId : Common.DoubtId,
    caller : Principal,
  ) : Bool {
    switch (doubts.find(func(d : DoubtInternal) : Bool { d.id == doubtId })) {
      case null { false };
      case (?d) {
        if (d.upvotedBy.contains(caller)) {
          d.upvotedBy.remove(caller);
        } else {
          d.upvotedBy.add(caller);
        };
        true;
      };
    };
  };

  public func addReply(
    doubts : List.List<DoubtInternal>,
    doubtId : Common.DoubtId,
    replyText : Text,
  ) : Bool {
    var found = false;
    for (d in doubts.values()) {
      if (d.id == doubtId) {
        found := true;
        d.replies.add({
          replyText;
          repliedAt = Time.now();
        });
      };
    };
    found;
  };

  public func getDoubt(
    doubts : List.List<DoubtInternal>,
    doubtId : Common.DoubtId,
  ) : ?Types.Doubt {
    switch (doubts.find(func(d : DoubtInternal) : Bool { d.id == doubtId })) {
      case null { null };
      case (?d) { ?toPublic(d) };
    };
  };

  public func toPublic(self : DoubtInternal) : Types.Doubt {
    {
      id = self.id;
      text = self.text;
      subject = self.subject;
      postedAt = self.postedAt;
      upvoteCount = self.upvotedBy.size();
      replies = self.replies.toArray();
    };
  };
};
