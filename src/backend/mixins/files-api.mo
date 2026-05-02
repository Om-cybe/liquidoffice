import List "mo:core/List";
import FilesLib "../lib/files";
import Types "../types/files";

mixin (files : List.List<FilesLib.FileRecord>, counter : { var nextId : Nat }) {

  public shared func createFile(args : Types.CreateFileArgs) : async ?Types.FileMetadata {
    switch (FilesLib.create(files, counter.nextId, args)) {
      case null null;
      case (?(record, newId)) {
        files.add(record);
        counter.nextId := newId;
        ?record.metadata;
      };
    };
  };

  public query func getFile(id : Nat) : async ?Types.FileRecord {
    FilesLib.get(files, id);
  };

  public query func listFiles() : async [Types.FileMetadata] {
    FilesLib.list(files);
  };

  public shared func updateFile(args : Types.UpdateFileArgs) : async Bool {
    FilesLib.update(files, args);
  };

  public shared func deleteFile(id : Nat) : async Bool {
    FilesLib.delete(files, id);
  };
};
