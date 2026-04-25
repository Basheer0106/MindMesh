import Map "mo:core/Map";
import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import AuthTypes "types/auth";
import MaterialTypes "types/materials";
import RagTypes "types/rag";
import ForumLib "lib/forum";
import Common "types/common";
import AuthMixin "mixins/auth-api";
import MaterialsMixin "mixins/materials-api";
import RagMixin "mixins/rag-api";
import ForumMixin "mixins/forum-api";

actor {
  // --- Extension infrastructure ---
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinObjectStorage();

  // --- Auth state ---
  let userProfiles = Map.empty<Common.UserId, AuthTypes.UserProfile>();

  // --- Materials state ---
  let materials = List.empty<MaterialTypes.Material>();
  let chunks = List.empty<MaterialTypes.Chunk>();

  // --- RAG / YouTube state ---
  let youtubeSessions = Map.empty<Text, RagTypes.YoutubeSession>();

  // --- Forum state ---
  let doubts = List.empty<ForumLib.DoubtInternal>();

  // --- Mixins ---
  include AuthMixin(accessControlState, userProfiles);
  include MaterialsMixin(accessControlState, userProfiles, materials, chunks);
  include RagMixin(accessControlState, userProfiles, materials, chunks, youtubeSessions);
  include ForumMixin(accessControlState, userProfiles, doubts);
};
