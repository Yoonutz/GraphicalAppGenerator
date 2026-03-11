export type FileExtension =
  | 'js' | 'ts' | 'jsx' | 'tsx'
  | 'cs' | 'ps1' | 'py' | 'sh'
  | 'json' | 'yaml' | 'yml'
  | 'unknown';

export interface NodeProperty {
  key: string;
  value: string;
}

export interface FileNodeData {
  fileName: string;
  fileType: FileExtension;
  description: string;
  properties: NodeProperty[];
  emittedEvents: string[];
  handledEvents: string[];
  content: string;
  // React Flow v12 requires an index signature on custom node data
  [key: string]: unknown;
}

export interface EventEdgeData {
  eventName: string;
  // React Flow v12 requires an index signature on custom edge data
  [key: string]: unknown;
}

export function detectFileType(fileName: string): FileExtension {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, FileExtension> = {
    js: 'js', ts: 'ts', jsx: 'jsx', tsx: 'tsx',
    cs: 'cs', ps1: 'ps1', py: 'py', sh: 'sh',
    json: 'json', yaml: 'yaml', yml: 'yml',
  };
  return map[ext] ?? 'unknown';
}
