// The developer pages (2026-12-20 — user: "개발자/Developers 메뉴 … 문서/Documentation, 변경사항/Changelog …
// 페이지 구축해. agenxy 매뉴얼에 있는 내용 기반으로"): `/docs/<chapter>` — the product manual, one chapter per
// page, its contents on the left (manual.ts) — and `/changelog` — CHANGELOG.md's releases, newest first, the
// versions on the left (changelog.ts). Both in the site's frame (SitePage). Loaded on their own (MarketingApp):
// the landing never downloads the manual.
import { type MouseEvent, useEffect, useLayoutEffect } from 'react';
import { Link, Navigate, useHref, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useI18n } from '../../i18n';
import { catalog } from '../messages/catalog';
import { SITE } from '../messages/site';
import { SitePage } from '../SiteHeader';
import { changelog } from './changelog';
import { CHAPTER_SLUGS, chapterPath, manualFor } from './manual';
import { Blocks } from '../../lib/markdown';

/** After a page change, go to the address's anchor (or the top); the fixed top bar is left clear by CSS. */
function useAnchorScroll(key: string) {
  const { hash } = useLocation();
  useLayoutEffect(() => {
    const el = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (el) el.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }, [key, hash]);
}

export function Docs() {
  const { t, locale } = useI18n();
  const { slug } = useParams();
  const navigate = useNavigate();
  // the manual's links carry no language; the page's address does (/en/docs/…)
  const docs = useHref(SITE.docsPath);
  const manual = manualFor(locale);
  const index = manual.chapters.findIndex((c) => c.slug === slug);
  const chapter = manual.chapters[index];
  useAnchorScroll(`${locale}:${slug}`);
  useEffect(() => {
    if (chapter) document.title = `${chapter.title} · ${catalog['/manual'][locale][0]} · ${SITE.brand}`;
  }, [chapter, t]);
  if (!chapter) return <Navigate to={chapterPath(CHAPTER_SLUGS[0])} replace />;
  const prev = manual.chapters[index - 1];
  const next = manual.chapters[index + 1];
  // the manual's own links to other chapters move inside the site, not by reloading it
  const follow = (e: MouseEvent<HTMLElement>) => {
    const a = (e.target as HTMLElement).closest('a');
    const href = a?.getAttribute('href');
    if (!a || !href?.startsWith(`${docs}/`) || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(`${SITE.docsPath}${href.slice(docs.length)}`);
  };
  return (
    <SitePage className="dev-page-frame">
      <div className="dev-page" lang={manual.lang}>
        <aside className="dev-side">
          <p className="dev-side-title">{catalog['/manual'][locale][0]}</p>
          {manual.version && <p className="dev-side-meta">{t('dev.docs.version', { version: manual.version })}</p>}
          <nav aria-label={t('dev.docs.contents')}>
            <ol className="dev-toc">
              {manual.chapters.map((c) => (
                <li key={c.slug}>
                  <Link reloadDocument to={chapterPath(c.slug)} aria-current={c.slug === chapter.slug ? 'page' : undefined}>
                    <span className="dev-toc-num">{c.num}</span>
                    {c.title}
                  </Link>
                  {c.slug === chapter.slug && c.subs.length > 0 && (
                    <ol className="dev-toc-sub">
                      {c.subs.map((s) => (
                        <li key={s.id}>
                          <Link to={chapterPath(c.slug, s.id)}>{s.title}</Link>
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        </aside>
        <main className="dev-main">
          <article className="panel dev-doc" data-testid="dev-docs" data-chapter={chapter.slug}>
            {locale === 'zh-CN' && <p className="dev-note">{t('dev.docs.inEnglish')}</p>}
            <h1>
              <span className="dev-doc-num">{chapter.num}.</span> {chapter.title}
            </h1>
            {/* the manual's own HTML, from the repository, cleaned in manual.ts */}
            <div className="dev-doc-body" onClick={follow} dangerouslySetInnerHTML={{ __html: chapter.html.replaceAll(`href="${SITE.docsPath}/`, `href="${docs}/`) }} />
            <nav className="dev-pager" aria-label={t('dev.docs.pager')}>
              {prev ? (
                <Link reloadDocument to={chapterPath(prev.slug)} className="dev-pager-prev">
                  <span>{t('dev.docs.prev')}</span>
                  {prev.num}. {prev.title}
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link reloadDocument to={chapterPath(next.slug)} className="dev-pager-next">
                  <span>{t('dev.docs.next')}</span>
                  {next.num}. {next.title}
                </Link>
              )}
            </nav>
          </article>
        </main>
      </div>
    </SitePage>
  );
}

export function Changelog() {
  const { t, locale } = useI18n();
  const { lead, releases } = changelog();
  useAnchorScroll('changelog');
  useEffect(() => {
    document.title = `${t('dev.changelog')} · ${SITE.brand}`;
  }, [t]);
  return (
    <SitePage className="dev-page-frame">
      <div className="dev-page" lang="en">
        <aside className="dev-side">
          <p className="dev-side-title">{t('dev.changelog')}</p>
          <nav aria-label={t('dev.changelog.versions')}>
            <ol className="dev-toc dev-toc-versions">
              {releases.map((r) => (
                <li key={r.anchor}>
                  <a href={`#${r.anchor}`}>
                    {/^unreleased$/i.test(r.version) ? t('dev.changelog.unreleased') : `v${r.version}`}
                    {r.date && <span className="dev-toc-date">{r.date}</span>}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
        <main className="dev-main">
          <article className="panel dev-doc dev-changelog" data-testid="dev-changelog">
            {locale !== 'en' && <p className="dev-note" lang={locale}>{t('dev.changelog.inEnglish')}</p>}
            <h1 lang={locale}>{t('dev.changelog')}</h1>
            <div className="dev-doc-body">
              <Blocks blocks={lead} />
            </div>
            {releases.map((r) => (
              <section key={r.anchor} id={r.anchor} className="dev-release" aria-labelledby={`${r.anchor}-title`}>
                <h2 id={`${r.anchor}-title`}>
                  {/^unreleased$/i.test(r.version) ? <span lang={locale}>{t('dev.changelog.unreleased')}</span> : `v${r.version}`}
                  {r.date && <time dateTime={r.date}>{r.date}</time>}
                </h2>
                {r.name && <p className="dev-release-name">{r.name}</p>}
                <div className="dev-doc-body">
                  <Blocks blocks={r.blocks} />
                </div>
              </section>
            ))}
          </article>
        </main>
      </div>
    </SitePage>
  );
}
