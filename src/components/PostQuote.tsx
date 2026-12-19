import { postBody } from '../i18n/resetPost';

export function PostQuote({ children, planned = false }: { children: string; planned?: boolean }) {
  const body = postBody(children);
  if (!body) return null;
  const mark = `font-serif text-[1.65em] font-bold leading-[0] align-[-0.18em] ${
    planned ? 'text-amber-600 dark:text-[#ffbc70]' : 'text-zinc-400 dark:text-zinc-500'
  }`;
  return <>
    <span className={`${mark} mr-[0.12em]`}>“</span>
    {body}
    <span className={`${mark} ml-[0.12em]`}>”</span>
  </>;
}
