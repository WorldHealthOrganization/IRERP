export function isEditorContentEmpty(html: string): boolean {
  const cleaned = html

    .replace(/<[^/>][^>]*><\/[^>]+>/g, '') // remove empty tags like <p></p>, <h1></h1>

    .replace(/<br\s*\/?>/g, '') // remove <br>

    .replace(/&nbsp;/g, '') // remove non-breaking spaces

    .replace(/\s+/g, ''); // remove all whitespace

  return cleaned === '';
}
