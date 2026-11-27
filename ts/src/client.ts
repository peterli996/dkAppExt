import { Client } from 'haystack-nclient'
import { fin5Top } from '@j2inn/fin5-ui-utils/dist/fin5Top/fin5Top'
import { getHashParameters } from '@j2inn/fin5-ui-utils/dist/fin5Top/useFin5AppURLHashParameter'

const PROJECT_NAME_KEY = 'dkAppExt.projectName'

// 官方（@j2inn/fin5-ui-utils）：项目名从平台注入的fin5Top.finstack.projectName 拿；
// 外部独立访问（不在 FIN 的 iframe 里）时 fin5Top 拿不到，退回 URL hash 读 projectName
// （地址形如 .../index.html#projectName=xxx）；hash 只在首次打开时能读到——下面会把它清空
// （见 router/index.tsx 的说明），刷新页面或点菜单跳路由之后 hash 里就没有了，所以再用
// sessionStorage 兜底一份：同一个标签页内记住这次用的是哪个项目，不同标签页互不影响
// （projectName 是 per-tab 概念，不能用 localStorage，否则多个标签页会互相覆盖）。
const projectName =
	fin5Top?.finstack?.projectName ??
	getHashParameters().get('projectName') ??
	sessionStorage.getItem(PROJECT_NAME_KEY) ??
	undefined

if (projectName) {
	sessionStorage.setItem(PROJECT_NAME_KEY, projectName)
}

// 路由用 createHashRouter（原因见 router/index.tsx），跟上面 `#projectName=xxx` 抢同一个
// window.location.hash：projectName 读完后立刻清掉 hash，避免路由把它当成一个不存在的路径匹配到 404。
if (window.location.hash) {
	window.history.replaceState(
		null,
		'',
		window.location.pathname + window.location.search
	)
}

// console.log('projectName')
// console.log(getHashParameters().toString())
// console.log(getHashParameters().get('projectName'))
// console.log(getHashParameters().get('page'))

export const client = new Client({
	base: new URL(window.location.href),
	project: projectName,
})
