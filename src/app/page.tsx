import { Nav, SmoothScroll } from '@/components/Shell';
import { Stage } from '@/components/Stage';
import { Atelier, Book, Collection, Details, Footer, Performance, Services } from '@/components/Sections';

export default function Home() {
  return (
    <SmoothScroll>
      <Nav />
      <main>
        <Stage />
        <div className="after">
          <Performance />
          <Details />
          <Atelier />
          <Services />
          <Collection />
          <Book />
        </div>
      </main>
      <Footer />
    </SmoothScroll>
  );
}
