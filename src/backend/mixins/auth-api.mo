import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import AuthLib "../lib/auth";
import Types "../types/auth";
import Common "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  userProfiles : Map.Map<Common.UserId, Types.UserProfile>,
) {
  public shared ({ caller }) func registerProfile(role : Types.UserRole, displayName : Text) : async Types.UserProfile {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous principals cannot register");
    };
    AuthLib.registerUser(userProfiles, caller, role, displayName);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?Types.UserProfile {
    AuthLib.getProfile(userProfiles, caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : Types.UserProfile) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized");
    };
    // Enforce that the profile id matches the caller
    userProfiles.add(caller, { profile with id = caller });
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?Types.UserProfile {
    AuthLib.getProfile(userProfiles, user);
  };

  public shared ({ caller }) func updateDisplayName(newName : Text) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized");
    };
    AuthLib.updateDisplayName(userProfiles, caller, newName);
  };
};
