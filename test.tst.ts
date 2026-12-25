import { Data, pipe, Stream } from "effect";
import { expect, it } from "tstyche";

class ErrorA extends Data.TaggedError("ErrorA")<{
	readonly message: string;
}> {}

class ErrorB extends Data.TaggedError("ErrorB")<{
	readonly code: number;
}> {}

declare const stream: Stream.Stream<string, ErrorA | ErrorB, "dep-1">;

it("supports refinement with orElse", () => {
	pipe(
		stream,
		Stream.catchIf(
			(error): error is ErrorA => error._tag === "ErrorA",
			() => Stream.succeed(1),
			(error) => {
				expect(error).type.toBe<ErrorB>();
				return Stream.succeed(2);
			},
		),
	);
});
