import { buildFormSchema } from "@/modules/form-engine/schema-mapper/schema-mapper";

export const ValidationEngine = {
  fromMetadata: buildFormSchema,
};
