import {readFileSync,writeFileSync} from 'node:fs'
const name=process.argv[2]
if(!['frontier-fc','frontier-fc-draft'].includes(name)) throw new Error('Use frontier-fc or frontier-fc-draft.')
const file=new URL('../wrangler.toml',import.meta.url)
writeFileSync(file,readFileSync(file,'utf8').replace(/^name = ".*"/m,`name = "${name}"`).replace(/^APP_NAME = ".*"/m,`APP_NAME = "${name}"`))
console.log(`Deploy name set to ${name}. Immutable app identity unchanged.`)
