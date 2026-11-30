import { UserError } from './errors.js';
import { id } from './documents.js';

export const maxTextBytes = 32 * 1024;
export const isAttachment = (ref) => typeof ref === 'string' && /^file-[0-9]{1,24}$/.test(ref);
export const tourRef = (value) => (isAttachment(value) ? value : id(value));

export function supportedFile(file) {
  return (
    typeof file?.filename === 'string' &&
    /\.txt$/i.test(file.filename) &&
    Number.isInteger(file.size) &&
    file.size > 0 &&
    file.size <= maxTextBytes
  );
}

export function blocksFromText(bytes) {
  if (bytes.byteLength > maxTextBytes) throw new UserError('Attach a text tour note of 32 KiB or less.');
  let text;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new UserError('Save the tour note as UTF-8 plain text and attach it again.');
  }
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(text))
    throw new UserError('This attachment contains binary data. Use a UTF-8 text tour note.');
  const lines = text.split(/\r\n?|\n/).map((line) => line.trim()).filter(Boolean);
  if (!lines.length || lines.length > 100 || lines.some((line) => line.length > 1600))
    throw new UserError('Use 1–100 nonempty lines, with up to 1,600 characters per line.');
  return lines.map((line) => {
    const heading = /^#{1,6}\s+(.+)$/.exec(line);
    return { kind: heading ? 'heading' : 'paragraph', text: heading ? heading[1] : line };
  });
}
