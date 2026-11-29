var $=async()=>await(async f=>{for(const{Path:c,Name:d,File:O}of f)for(const[n,_]of await(await import("../Function/Directory.js")).default(await(await import("../Function/Package.js")).default("NPM"))){const p=`${n}/.github`,t=await O();if(c==="/workflows/"&&d==="Node.yml"){let o=!1;try{await(await import("node:fs/promises")).access(`${n}/turbo.json`,(await import("node:fs/promises")).constants.F_OK),o=!0}catch{o=!1}if(o){const a=[...t].join(""),e=a.indexOf("        steps:");e!==-1&&(t.clear(),t.add(a.slice(0,e+14)),t.add(`
            - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

            - uses: pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1

            - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
              with:
                  node-version: \${{ matrix.node-version }}
                  cache: "pnpm"
                  cache-dependency-path: ./pnpm-lock.yaml

            - uses: actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6.1.0
              with:
                  path: .turbo
                  key: turbo-\${{ matrix.node-version }}-\${{ github.sha }}
                  restore-keys: turbo-\${{ matrix.node-version }}-

            - run: pnpm install

            - run: pnpm run build

            - run: pnpm run test
`))}for(const a of _){if(o)continue;const e=(await import("node:path")).dirname(a).replace(n,""),w=(await(await import("node:fs/promises")).readFile(a,"utf-8")).toString(),u=(await(await import("../Function/Type.js")).default()).get(a.split("/").pop());try{if(typeof u<"u"&&u==="NPM"){const r=JSON.parse(w);for(const i of["bundledDependencies","bundleDependencies","dependencies","devDependencies","extensionDependencies","optionalDependencies","peerDependencies","peerDependenciesMeta"].sort())typeof r[i]<"u"&&t.add(`
            - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
              with:
                  node-version: \${{ matrix.node-version }}
                  cache: "pnpm"
                  cache-dependency-path: .${e}/pnpm-lock.yaml

            - run: pnpm install
              working-directory: .${e}
`);for(const i in r)if(Object.prototype.hasOwnProperty.call(r,i)){const m=r[i];if(i==="scripts")for(const s in m)Object.prototype.hasOwnProperty.call(m,s)&&(s==="build"&&t.add(`
            - run: pnpm run build
              working-directory: .

            - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
              with:
                  name: .${e.replaceAll("/","-")}-Node-\${{ matrix.node-version }}-Target
                  path: .${e}/Target
`),s==="prepublishOnly"&&t.add(`
            - run: pnpm run prepublishOnly
              working-directory: .

            - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
              with:
                  name: .${e.replaceAll("/","-")}-Node-\${{ matrix.node-version }}-Target
                  path: .${e}/Target
`),s==="Build"&&t.add(`
            - run: pnpm run Build
              working-directory: .

            - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
              with:
                  name: .${e.replaceAll("/","-")}-Node-\${{ matrix.node-version }}-Target
                  path: .${e}/Target
`),s==="test"&&t.add(`
            - run: pnpm run test
              working-directory: .${e}
`))}}}catch(r){console.log(`Could not create: ${a}`),console.log(r)}}}let l="main";try{await(await import("node:fs/promises")).access(n,(await import("node:fs/promises")).constants.F_OK);const o=process.cwd();process.chdir(n),l=(await import("child_process")).execSync("git rev-parse --abbrev-ref HEAD").toString().trim(),process.chdir(o)}catch{console.log(`Could not access: ${n}`)}if(t.size>1){try{await(await import("node:fs/promises")).mkdir(`${p}${c}`,{recursive:!0})}catch{console.log(`Could not create: ${p}${c}`)}try{await(await import("node:fs/promises")).writeFile(`${p}${c}${d}`,`${[...t].join("")}`.replaceAll("$Branch$",l))}catch{console.log(`Could not create workflow for: ${p}/workflows/Node.yml`)}}}})((await import("../Variable/Node.js")).default);export{$ as default};
