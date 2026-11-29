import type Files from "../Type/File.js";

/**
 * @module Node
 *
 */
/**
 * It takes a list of files, and for each file, it checks if the file is a workflow file, and if it is,
 * it checks if the file is a node workflow file, and if it is, it checks if the file is a node
 * workflow file for a package that has dependencies, and if it is, it adds the dependencies to the
 * workflow file
 *
 * @param Files - containers
 *
 */
export default async () =>
	await (async (Files: Files) => {
		for (const { Path, Name, File } of Files) {
			for (const [_Directory, FilesPackage] of await (
				await import("@Function/Directory.js")
			).default(
				await (await import("@Function/Package.js")).default("NPM"),
			)) {
				const GitHub = `${_Directory}/.github`;

				const Base = await File();

				if (Path === "/workflows/" && Name === "Node.yml") {
					let Monorepo = false;

					try {
						await (
							await import("node:fs/promises")
						).access(
							`${_Directory}/turbo.json`,
							(await import("node:fs/promises")).constants.F_OK,
						);

						Monorepo = true;
					} catch {
						Monorepo = false;
					}

					if (Monorepo) {
						const Template = [...Base].join("");
						const Steps = Template.indexOf("        steps:");

						if (Steps !== -1) {
							Base.clear();

							Base.add(
								Template.slice(
									0,
									Steps + "        steps:".length,
								),
							);

							Base.add(`
            - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

            - uses: pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1

            - uses: actions/setup-node@${process.env["VERSION_ACTIONS_SETUP_NODE"]} # ${process.env["VERSION_ACTIONS_SETUP_NODE_TAG"]}
              with:
                  node-version: \${{ matrix.node-version }}
                  cache: "pnpm"
                  cache-dependency-path: ./pnpm-lock.yaml

            - uses: actions/cache@${process.env["VERSION_ACTIONS_CACHE"]} # ${process.env["VERSION_ACTIONS_CACHE_TAG"]}
              with:
                  path: .turbo
                  key: turbo-\${{ matrix.node-version }}-\${{ github.sha }}
                  restore-keys: turbo-\${{ matrix.node-version }}-

            - run: pnpm install

            - run: pnpm run build

            - run: pnpm run test
`);
						}
					}

					for (const Package of FilesPackage) {
						if (Monorepo) {
							continue;
						}

						const Directory = (await import("node:path"))
							.dirname(Package)
							.replace(_Directory, "");

						const FilePackage = (
							await (
								await import("node:fs/promises")
							).readFile(Package, "utf-8")
						).toString();

						const Environment = (
							await (await import("@Function/Type.js")).default()
						).get(Package.split("/").pop());

						try {
							if (
								typeof Environment !== "undefined" &&
								Environment === "NPM"
							) {
								const JSONPackage = JSON.parse(FilePackage);

								for (const bundle of [
									"bundledDependencies",
									"bundleDependencies",
									"dependencies",
									"devDependencies",
									"extensionDependencies",
									"optionalDependencies",
									"peerDependencies",
									"peerDependenciesMeta",
								].sort()) {
									if (
										typeof JSONPackage[bundle] !==
										"undefined"
									) {
										Base.add(`
            - uses: actions/setup-node@${process.env["VERSION_ACTIONS_SETUP_NODE"]} # ${process.env["VERSION_ACTIONS_SETUP_NODE_TAG"]}
              with:
                  node-version: \${{ matrix.node-version }}
                  cache: "pnpm"
                  cache-dependency-path: .${Directory}/pnpm-lock.yaml

            - run: pnpm install
              working-directory: .${Directory}
`);
									}
								}

								for (const Key in JSONPackage) {
									if (
										Object.prototype.hasOwnProperty.call(
											JSONPackage,
											Key,
										)
									) {
										const Value = JSONPackage[Key];

										if (Key === "scripts") {
											for (const Script in Value) {
												if (
													Object.prototype.hasOwnProperty.call(
														Value,
														Script,
													)
												) {
													// TODO: Rework this to have scripts in an array and checked in a foreach
													if (Script === "build") {
														Base.add(`
            - run: pnpm run build
              working-directory: .

            - uses: actions/upload-artifact@${process.env["VERSION_ACTIONS_UPLOAD_ARTIFACT"]} # ${process.env["VERSION_ACTIONS_UPLOAD_ARTIFACT_TAG"]}
              with:
                  name: .${Directory.replaceAll("/", "-")}-Node-\${{ matrix.node-version }}-Target
                  path: .${Directory}/Target
`);
													}

													if (
														Script ===
														"prepublishOnly"
													) {
														Base.add(`
            - run: pnpm run prepublishOnly
              working-directory: .

            - uses: actions/upload-artifact@${process.env["VERSION_ACTIONS_UPLOAD_ARTIFACT"]} # ${process.env["VERSION_ACTIONS_UPLOAD_ARTIFACT_TAG"]}
              with:
                  name: .${Directory.replaceAll("/", "-")}-Node-\${{ matrix.node-version }}-Target
                  path: .${Directory}/Target
`);
													}

													if (Script === "Build") {
														Base.add(`
            - run: pnpm run Build
              working-directory: .

            - uses: actions/upload-artifact@${process.env["VERSION_ACTIONS_UPLOAD_ARTIFACT"]} # ${process.env["VERSION_ACTIONS_UPLOAD_ARTIFACT_TAG"]}
              with:
                  name: .${Directory.replaceAll("/", "-")}-Node-\${{ matrix.node-version }}-Target
                  path: .${Directory}/Target
`);
													}

													if (Script === "test") {
														Base.add(`
            - run: pnpm run test
              working-directory: .${Directory}
`);
													}
												}
											}
										}
									}
								}
							}
						} catch (_Error) {
							console.log(`Could not create: ${Package}`);
							console.log(_Error);
						}
					}
				}

				let Branch = "main";

				try {
					await (
						await import("node:fs/promises")
					).access(
						_Directory,
						(await import("node:fs/promises")).constants.F_OK,
					);

					const Current = process.cwd();

					process.chdir(_Directory);

					Branch = (await import("child_process"))
						.execSync("git rev-parse --abbrev-ref HEAD")
						.toString()
						.trim();

					process.chdir(Current);
				} catch (_Error) {
					console.log(`Could not access: ${_Directory}`);
				}

				if (Base.size > 1) {
					try {
						await (
							await import("node:fs/promises")
						).mkdir(`${GitHub}${Path}`, {
							recursive: true,
						});
					} catch {
						console.log(`Could not create: ${GitHub}${Path}`);
					}

					try {
						await (
							await import("node:fs/promises")
						).writeFile(
							`${GitHub}${Path}${Name}`,
							`${[...Base].join("")}`.replaceAll(
								"$Branch$",
								Branch,
							),
						);
					} catch {
						console.log(
							`Could not create workflow for: ${GitHub}/workflows/Node.yml`,
						);
					}
				}
			}
		}
	})((await import("@Variable/Node.js")).default);
