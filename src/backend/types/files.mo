module {
  public type ToolType = { #word; #excel; #powerpoint };

  public type FileMetadata = {
    id : Nat;
    name : Text;
    toolType : ToolType;
    createdAt : Int;
    updatedAt : Int;
    size : Nat;
  };

  public type FileRecord = {
    metadata : FileMetadata;
    content : Text;
  };

  public type CreateFileArgs = {
    name : Text;
    toolType : ToolType;
    content : Text;
  };

  public type UpdateFileArgs = {
    id : Nat;
    name : Text;
    content : Text;
  };
};
