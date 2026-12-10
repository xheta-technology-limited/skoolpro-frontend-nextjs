/** A catalogue shipped with the server, installed or not. */
export type StandardCatalogue = {
  key: string;
  name: string;
  framework: string;
  source_version: string;
  standards: number;
  installed: boolean;
  installed_version: string | null;
};
