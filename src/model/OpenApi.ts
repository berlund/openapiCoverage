export type OpenApiPath = {
  [method: string]: {
    responses: { [status: string]: number }
  };
}

export interface OpenApiSpec {
  paths: {
    [path: string]: OpenApiPath;
  };
}