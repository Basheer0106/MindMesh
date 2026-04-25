import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Storage "mo:caffeineai-object-storage/Storage";
import MaterialsLib "../lib/materials";
import AuthLib "../lib/auth";
import Types "../types/materials";
import AuthTypes "../types/auth";
import Common "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  userProfiles : Map.Map<Common.UserId, AuthTypes.UserProfile>,
  materials : List.List<Types.Material>,
  chunks : List.List<Types.Chunk>,
) {
  var nextMaterialId : Nat = 1;
  var nextChunkId : Nat = 1;

  public shared ({ caller }) func uploadMaterial(
    subject : Text,
    topic : Text,
    filename : Text,
    blob : Storage.ExternalBlob,
    fileType : Types.FileType,
  ) : async Types.Material {
    if (not AuthLib.isTeacher(userProfiles, caller)) {
      Runtime.trap("Unauthorized: Only teachers can upload materials");
    };
    let mat = MaterialsLib.addMaterial(materials, nextMaterialId, caller, subject, topic, filename, blob, fileType);
    nextMaterialId += 1;
    mat;
  };

  public query ({ caller }) func listMaterials(subjectFilter : ?Text) : async [Types.Material] {
    MaterialsLib.listMaterials(materials, subjectFilter);
  };

  public shared ({ caller }) func deleteMaterial(id : Common.MaterialId) : async Bool {
    if (not AuthLib.isTeacher(userProfiles, caller)) {
      Runtime.trap("Unauthorized: Only teachers can delete materials");
    };
    MaterialsLib.deleteMaterial(materials, chunks, id, caller);
  };

  public shared ({ caller }) func storeChunks(
    materialId : Common.MaterialId,
    chunkTexts : [Text],
    embeddings : [[Float]],
  ) : async Nat {
    if (not AuthLib.isTeacher(userProfiles, caller)) {
      Runtime.trap("Unauthorized: Only teachers can store chunks");
    };
    let count = MaterialsLib.addChunks(chunks, nextChunkId, materialId, chunkTexts, embeddings);
    nextChunkId += chunkTexts.size();
    count;
  };
};
