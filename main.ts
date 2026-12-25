import assert from "node:assert";
import path from "node:path";
import {
	type CallExpression,
	type Node,
	type SourceFile,
	isCallExpression,
	isIdentifier,
} from "typescript/ast";
import { API, TypeFlags } from "typescript/sync";

export function findExpectNode(
	sourceFile: SourceFile,
): CallExpression | undefined {
	let result: CallExpression | undefined;

	const visit = (node: Node): void => {
		if (result) return;

		if (
			isCallExpression(node) &&
			isIdentifier(node.expression) &&
			node.expression.text === "expect"
		) {
			result = node;
			return;
		}

		node.forEachChild(visit);
	};

	visit(sourceFile);

	return result;
}

const tsconfigPath = path.resolve("./tsconfig.json");
const sourceFilePath = path.resolve("./test.tst.ts");

using api = new API();

const snapshot = api.createSnapshot({ openProjects: [tsconfigPath] });
const project = snapshot.getConfiguredProject(tsconfigPath);
assert.ok(project);

const sourceFile = project.program.getSourceFile(sourceFilePath);
assert.ok(sourceFile);

const expectNode = findExpectNode(sourceFile);
assert.ok(expectNode);

const type = project.checker.getTypeAtLocation(expectNode.arguments[0]!);
assert.ok(type);

assert.ok(type.flags & TypeFlags.Never);
