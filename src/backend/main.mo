import List "mo:core/List";
import FilesLib "lib/files";
import FilesApi "mixins/files-api";

actor {
  let files = List.empty<FilesLib.FileRecord>();
  let counter = { var nextId : Nat = 0 };

  include FilesApi(files, counter);
};

