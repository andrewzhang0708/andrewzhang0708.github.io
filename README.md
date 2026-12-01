https://andrewzhang0708.github.io

## 学校作品集版本

根目录（不带学校路径）是 main 内容。`Schools.txt` 每行一个学校路径；运行以下命令生成所有学校的首页、分类页和项目页：

```sh
node scripts/build-schools.cjs
```

例如 `/nyu-itp/`、`/nyu-tandon/`、`/asu-cs/`。GitHub Pages 会将不带末尾斜杠的目录地址重定向至带斜杠的地址。页面之间的导航保留学校路径，图片、脚本和样式共用根目录资源。

### 修改一个学校的内容

编辑 `school-branches/<学校>.json`。`patches` 按 main 文件路径保存学校差异，`find` 必须在源页面中恰好出现一次，`replace` 是该学校使用的 HTML。例如：

```json
{
  "patches": {
    "index.html": [
      {
        "find": "Amplifying human creativity through storytelling and computing.",
        "replace": "Exploring creative expression through interactive experiences."
      }
    ]
  }
}
```

可以替换介绍、调整项目排序，或将完整项目卡片替换为空字符串以隐藏项目。隐藏卡片不会禁止直接访问项目页，这不是访问控制。补丁中的链接按照 main 页面的相对路径填写。不要直接编辑学校目录中的生成页面。

### 从 main 同步

修改根目录或 `projects/` 的 HTML，然后重新运行生成命令。所有学校继承 main 的更新并重新应用自己的补丁；当 main 改动导致补丁匹配失败或不唯一时，命令报错且不写入页面，需要调整对应 JSON 后再生成。学校目前没有指定差异，因此初始版本均继承 main。

这些是同一个 Git 分支内的内容分支，不是 Git refs：main HTML、学校 JSON 和生成页面一起提交，能够在一次 GitHub Pages 部署中提供全部路径。使用 `git log -- school-branches/nyu-itp.json` 查看学校修改历史。`./update.sh -m "说明"` 会在提交前自动生成并测试；手动提交时先运行生成命令，并将 `Schools.txt`、学校配置及生成页面一起提交。此实现不自动推送或改变 Pages 部署设置。

```sh
node --test scripts/build-schools.test.cjs
```
