import Common "common";
import Storage "mo:caffeineai-object-storage/Storage";

module {
  public type FileType = {
    #pdf;
    #doc;
    #txt;
    #other : Text;
  };

  public type Material = {
    id : Common.MaterialId;
    uploadedBy : Common.UserId;
    subject : Text;
    topic : Text;
    filename : Text;
    blob : Storage.ExternalBlob;
    fileType : FileType;
    uploadedAt : Common.Timestamp;
  };

  public type Chunk = {
    id : Common.ChunkId;
    materialId : Common.MaterialId;
    chunkText : Text;
    embedding : [Float];
    chunkIndex : Nat;
  };

  public type SimilarChunk = {
    chunk : Chunk;
    similarity : Float;
  };
};
