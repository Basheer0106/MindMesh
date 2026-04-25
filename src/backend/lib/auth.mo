import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Types "../types/auth";
import Common "../types/common";

module {
  public func registerUser(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    caller : Principal,
    role : Types.UserRole,
    displayName : Text,
  ) : Types.UserProfile {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous principals cannot register");
    };
    let profile : Types.UserProfile = {
      id = caller;
      role;
      displayName;
      createdAt = Time.now();
    };
    profiles.add(caller, profile);
    profile;
  };

  public func getProfile(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    caller : Principal,
  ) : ?Types.UserProfile {
    profiles.get(caller);
  };

  public func updateDisplayName(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    caller : Principal,
    newName : Text,
  ) : () {
    switch (profiles.get(caller)) {
      case null { Runtime.trap("Profile not found") };
      case (?p) {
        profiles.add(caller, { p with displayName = newName });
      };
    };
  };

  public func isTeacher(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    caller : Principal,
  ) : Bool {
    switch (profiles.get(caller)) {
      case (?(p)) { p.role == #teacher };
      case null { false };
    };
  };
};
