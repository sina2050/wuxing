import type { BirthInput } from "./chart";
import type { RelationKey } from "./relations";

export type Person = {
  id: string;
  name: string;
  birth: BirthInput;
  isMe: boolean;
  relation: RelationKey;
  createdAt: number;
};
