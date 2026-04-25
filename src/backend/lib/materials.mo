import List "mo:core/List";
import Time "mo:core/Time";
import Float "mo:core/Float";
import Principal "mo:core/Principal";
import Storage "mo:caffeineai-object-storage/Storage";
import Types "../types/materials";
import Common "../types/common";

module {
  public func addMaterial(
    materials : List.List<Types.Material>,
    nextId : Nat,
    caller : Principal,
    subject : Text,
    topic : Text,
    filename : Text,
    blob : Storage.ExternalBlob,
    fileType : Types.FileType,
  ) : Types.Material {
    let mat : Types.Material = {
      id = nextId;
      uploadedBy = caller;
      subject;
      topic;
      filename;
      blob;
      fileType;
      uploadedAt = Time.now();
    };
    materials.add(mat);
    mat;
  };

  public func listMaterials(
    materials : List.List<Types.Material>,
    subjectFilter : ?Text,
  ) : [Types.Material] {
    switch (subjectFilter) {
      case null { materials.toArray() };
      case (?s) {
        materials.filter(func(m) { m.subject == s }).toArray()
      };
    };
  };

  public func deleteMaterial(
    materials : List.List<Types.Material>,
    chunks : List.List<Types.Chunk>,
    id : Common.MaterialId,
    _caller : Principal,
  ) : Bool {
    let _sizeBefore = materials.size();
    materials.mapInPlace(func(m) { m }); // no-op
    // find and remove
    let found = materials.find(func(m : Types.Material) : Bool { m.id == id });
    switch (found) {
      case null { false };
      case (?_mat) {
        // remove from materials (retain all that don't match)
        let remaining = materials.filter(func(m : Types.Material) : Bool { m.id != id });
        materials.clear();
        materials.append(remaining);
        // remove associated chunks
        let remainingChunks = chunks.filter(func(c : Types.Chunk) : Bool { c.materialId != id });
        chunks.clear();
        chunks.append(remainingChunks);
        true;
      };
    };
  };

  public func addChunks(
    chunks : List.List<Types.Chunk>,
    nextChunkId : Nat,
    materialId : Common.MaterialId,
    chunkTexts : [Text],
    embeddings : [[Float]],
  ) : Nat {
    var idCounter = nextChunkId;
    var i = 0;
    while (i < chunkTexts.size()) {
      let emb : [Float] = if (i < embeddings.size()) { embeddings[i] } else { [] };
      chunks.add({
        id = idCounter;
        materialId;
        chunkText = chunkTexts[i];
        embedding = emb;
        chunkIndex = i;
      });
      idCounter += 1;
      i += 1;
    };
    chunkTexts.size();
  };

  public func similaritySearch(
    chunks : List.List<Types.Chunk>,
    queryEmbedding : [Float],
    subjectFilter : ?Text,
    materials : List.List<Types.Material>,
    topK : Nat,
  ) : [Types.SimilarChunk] {
    // Build set of eligible materialIds based on subject filter
    let eligibleIds : List.List<Common.MaterialId> = switch (subjectFilter) {
      case null {
        let ids = List.empty<Common.MaterialId>();
        for (m in materials.values()) { ids.add(m.id) };
        ids;
      };
      case (?s) {
        let ids = List.empty<Common.MaterialId>();
        for (m in materials.values()) {
          if (m.subject == s) { ids.add(m.id) };
        };
        ids;
      };
    };

    let scored = List.empty<Types.SimilarChunk>();
    for (chunk in chunks.values()) {
      let isEligible = eligibleIds.find(func(mid : Common.MaterialId) : Bool { mid == chunk.materialId });
      switch (isEligible) {
        case null {};
        case (?_) {
          let sim = cosineSimilarity(queryEmbedding, chunk.embedding);
          scored.add({ chunk; similarity = sim });
        };
      };
    };

    // Sort descending by similarity
    let sorted = scored.values().sort(func(a : Types.SimilarChunk, b : Types.SimilarChunk) : { #less; #equal; #greater } {
      if (a.similarity > b.similarity) { #less }
      else if (a.similarity < b.similarity) { #greater }
      else { #equal }
    });

    // Take top K
    let result = List.empty<Types.SimilarChunk>();
    var count = 0;
    for (item in sorted) {
      if (count < topK) {
        result.add(item);
        count += 1;
      };
    };
    result.toArray();
  };

  public func cosineSimilarity(a : [Float], b : [Float]) : Float {
    let len = if (a.size() < b.size()) { a.size() } else { b.size() };
    if (len == 0) { return 0.0 };
    var dot : Float = 0.0;
    var normA : Float = 0.0;
    var normB : Float = 0.0;
    var i = 0;
    while (i < len) {
      dot += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
      i += 1;
    };
    let denom = Float.sqrt(normA) * Float.sqrt(normB);
    if (denom == 0.0) { 0.0 } else { dot / denom };
  };
};
