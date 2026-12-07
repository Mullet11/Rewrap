import { FontWarmup } from './components/FontWarmup.tsx';
import Landing from './pages/Landing.tsx';
import Story from './pages/Story.tsx';
import Summary from './pages/Summary.tsx';
import Tutorial from './pages/Tutorial.tsx';
import Upload from './pages/Upload.tsx';
import { useRoute, type Route } from './router.ts';
import { RecapProvider } from './state/RecapProvider.tsx';

function Page({ route }: { route: Route }) {
  if (route === 'tutorial') return <Tutorial />;
  if (route === 'upload') return <Upload />;
  if (route === 'story') return <Story />;
  if (route === 'summary') return <Summary />;
  return <Landing />;
}

export default function App() {
  const route = useRoute();
  return (
    <RecapProvider>
      <FontWarmup />
      <Page route={route} />
    </RecapProvider>
  );
}
