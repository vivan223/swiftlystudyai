declare module 'youtube-transcript-api' {
  class TranscriptClient {
    constructor(options?: any);
    getTranscript(videoId: string, config?: any): Promise<Array<{ text: string; start: number; duration: number }>>;
    bulkGetTranscript(videoIds: string[], config?: any): Promise<any[]>;
  }

  export default TranscriptClient;
}
