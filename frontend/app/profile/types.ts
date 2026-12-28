export type StagedProfileImage =
  | { kind: "file"; file: File; previewUrl: string }
  | { kind: "remove" };
