export type CreateSectionInput = {
  course_id: string;
  title: string;
  description?: string | null;
};

export type UpdateSectionInput = {
  title?: string | null;
  description?: string | null;
};
