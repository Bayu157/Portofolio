import ContentLayout from '../component/layout/ContentLayout.jsx';
import Contact from '../component/section/contact.jsx';

export default function ContactPage() {
  return (
    <ContentLayout withAside={false} contentClass="pb-20 md:pb-16" innerClassName="gap-4">
      <div className="pt-4 md:pt-8">
        <Contact showInfo showHeader={false} />
      </div>
    </ContentLayout>
  );
}
