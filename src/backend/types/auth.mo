import Common "common";

module {
  public type UserRole = {
    #teacher;
    #student;
  };

  public type UserProfile = {
    id : Common.UserId;
    role : UserRole;
    displayName : Text;
    createdAt : Common.Timestamp;
  };
};
