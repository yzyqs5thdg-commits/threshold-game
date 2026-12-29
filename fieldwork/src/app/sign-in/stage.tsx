import { Glass } from "@/components/front/glass";
import { Lines } from "@/components/front/opening";

export function SignInStage() {
  return (
    <div data-scene="lens" data-ground="#7fd0bd" className="flex items-center justify-center bg-[#7fd0bd] py-20 text-center lg:min-h-svh" aria-hidden="true">
      <Glass />
      <p className="serif text-[clamp(3.6rem,9.6vw,10rem)] leading-[0.94] tracking-[-0.04em]">
        <Lines over={["What it", "*says."]} under={["What is", "*true."]} />
      </p>
    </div>
  );
}
