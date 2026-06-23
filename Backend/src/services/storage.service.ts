export type StoredObject = {
  key: string;
  url: string;
  contentType?: string;
  sizeBytes?: number;
};

export interface StorageService {
  putObject(input: { key: string; body: Buffer; contentType?: string }): Promise<StoredObject>;
  deleteObject(key: string): Promise<void>;
}

export class LocalStorageService implements StorageService {
  async putObject(input: {
    key: string;
    body: Buffer;
    contentType?: string;
  }): Promise<StoredObject> {
    return {
      key: input.key,
      url: `/local-storage/${input.key}`,
      contentType: input.contentType,
      sizeBytes: input.body.byteLength
    };
  }

  async deleteObject(_key: string): Promise<void> {
    return Promise.resolve();
  }
}

export const storageService: StorageService = new LocalStorageService();
