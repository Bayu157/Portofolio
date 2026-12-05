import { useEffect, useLayoutEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Render } from '@puckeditor/core';
import ContentLayout from '../component/layout/ContentLayout.jsx';
import NotFoundPage from '../component/page/NotFoundPage.jsx';
import { getPost } from '../cms/api.js';
import { blogPuckConfig, postHasContent, postToPuck } from '../puck/blogConfig.jsx';
import { PageMotion } from '../puck/motion.jsx';

export function BlogDetailView({ slug: slugProp }) {
  const params = useParams();
  const slug = slugProp || params.slug;
  const [post, setPost] = useState(null);
  const [ready, setReady] = useState(false);
  const loaded = ready && postHasContent(post);

  useEffect(() => {
    if (post?.title) document.title = post.title;
  }, [post?.title]);

  useEffect(() => {
    if (!slug) return undefined;
    let stop = false;
    setReady(false);
    getPost(slug)
      .then((row) => {
        if (!stop) setPost(row);
      })
      .catch(() => {
        if (!stop) setPost(null);
      })
      .finally(() => {
        if (!stop) setReady(true);
      });
    return () => {
      stop = true;
    };
  }, [slug]);

  useLayoutEffect(() => {
    if (slugProp) return undefined;
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    const toTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    };
    toTop();
    const frame = window.requestAnimationFrame(toTop);
    const timer = window.setTimeout(toTop, 0);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      root.style.scrollBehavior = previousBehavior;
      history.scrollRestoration = previousRestoration;
    };
  }, [slug, slugProp]);

  return (
    <ContentLayout withAside={false} paddingClass="px-0" contentClass="" innerClassName="gap-0" topClass="pt-2 md-pt-4">
      {!ready ? null : loaded ? (
        <PageMotion.Provider value>
          <Render config={blogPuckConfig} data={postToPuck(post)} />
        </PageMotion.Provider>
      ) : (
        <NotFoundPage
          variant="empty"
          actionHref="/blog"
          actionLabel="Kembali ke Blog"
        />
      )}
    </ContentLayout>
  );
}

export default function BlogDetailPage() {
  return <BlogDetailView />;
}
