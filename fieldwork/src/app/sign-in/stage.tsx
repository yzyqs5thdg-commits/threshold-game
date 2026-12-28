import { Glass } from "@/components/front/glass";
import { Lines } from "@/components/front/opening";

export function SignInStage() {
  return (
    <div data-scene="lens" className="flex items-center justify-center py-16 text-center lg:min-h-svh lg:border-r lg:border-hairline" aria-hidden="true">
      <Glass />
      <p className="serif text-[clamp(3.4rem,8.6vw,9rem)] leading-[0.96] tracking-[-0.035em]">
        <Lines over={["What it", "*says."]} under={["What is", "*true."]} />
      </p>
    </div>
  );
}
