import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Types "../types/files";

module {
  public type FileRecord = Types.FileRecord;
  public type FileMetadata = Types.FileMetadata;
  public type ToolType = Types.ToolType;
  public type CreateFileArgs = Types.CreateFileArgs;
  public type UpdateFileArgs = Types.UpdateFileArgs;

  let MAX_FILES : Nat = 1000;

  public func create(
    files : List.List<FileRecord>,
    nextId : Nat,
    args : CreateFileArgs,
  ) : ?(FileRecord, Nat) {
    if (files.size() >= MAX_FILES) return null;
    let now = Time.now();
    let metadata : FileMetadata = {
      id = nextId;
      name = args.name;
      toolType = args.toolType;
      createdAt = now;
      updatedAt = now;
      size = args.content.size();
    };
    let record : FileRecord = { metadata; content = args.content };
    ?(record, nextId + 1);
  };

  public func get(
    files : List.List<FileRecord>,
    id : Nat,
  ) : ?FileRecord {
    files.find(func(r) { r.metadata.id == id });
  };

  public func list(
    files : List.List<FileRecord>,
  ) : [FileMetadata] {
    let arr = files.toArray();
    let sorted = arr.sort(func(a : FileRecord, b : FileRecord) : { #less; #equal; #greater } {
      Int.compare(b.metadata.updatedAt, a.metadata.updatedAt);
    });
    sorted.map<FileRecord, FileMetadata>(func(r) { r.metadata });
  };

  public func update(
    files : List.List<FileRecord>,
    args : UpdateFileArgs,
  ) : Bool {
    var found = false;
    files.mapInPlace(func(r) {
      if (r.metadata.id == args.id) {
        found := true;
        {
          content = args.content;
          metadata = { r.metadata with
            name = args.name;
            updatedAt = Time.now();
            size = args.content.size();
          };
        };
      } else { r };
    });
    found;
  };

  public func delete(
    files : List.List<FileRecord>,
    id : Nat,
  ) : Bool {
    let sizeBefore = files.size();
    let filtered = files.filter(func(r) { r.metadata.id != id });
    let removed = sizeBefore != filtered.size();
    if (removed) {
      files.clear();
      files.append(filtered);
    };
    removed;
  };
};
