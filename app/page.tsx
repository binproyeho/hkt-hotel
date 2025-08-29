import Conversation from './components/conversation';

export default function Home() {
  return (
    <div className="w-screen h-screen overflow-hidden" suppressHydrationWarning>
      <Conversation />
    </div>
  );
}