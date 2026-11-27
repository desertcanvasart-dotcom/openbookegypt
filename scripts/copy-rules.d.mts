export interface CopyRule {
  id: string
  pattern: RegExp
  message: string
}

export interface CopyFinding {
  level: 'error' | 'warn'
  rule: string
  line: number
  message: string
  text: string
}

export declare const BANNED: CopyRule[]
export declare const WARN: CopyRule[]
export declare const IGNORE_MARK: string
export declare function checkText(text: string): CopyFinding[]
