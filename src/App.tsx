import { FontWarmup } from './components/FontWarmup.tsx';
import Landing from './pages/Landing.tsx';
import Tutorial from './pages/Tutorial.tsx';
import Upload from './pages/Upload.tsx';
import { useRoute, type Route } from './router.ts';

function Page({ route }: { route: Route }) {
  if (route === 'tutorial') return <Tutorial />;
  if (route === 'upload') return <Upload />;
  return <Landing />;
}

export default function App() {
  const route = useRoute();
  return (
    <>
      <FontWarmup />
      <Page route={route} />
    </>
  );
}
