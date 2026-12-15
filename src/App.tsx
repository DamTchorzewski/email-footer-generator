import { Simulator } from "./features/simulator/Simulator";
import { Header } from "./features/studio/Header";

export function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <h1 className="sr-only">E-mail signature studio</h1>
      <main id="main" className="mx-auto grid w-full max-w-[1600px] flex-1 gap-6 p-4 lg:p-6">
        <Simulator />
      </main>
    </div>
  );
}
