# 版本管理与旧版迁移

适用于 SaaS UI Composer 自身的安装与版本操作。切换 Skill 不改业务项目中的代码、已导出的组件、数据或设计偏好。用户要求更新站点中的组件时，另行核对项目改动。

## 安装与定位

检查当前会话加载的位置、项目及其祖先的 `.agents/skills/saas-ui-composer`、个人的 `~/.agents/skills/saas-ui-composer` 和 `${CODEX_HOME:-$HOME/.codex}/skills/saas-ui-composer`。发现多份时报告位置，只处理所选的那份。不要把本地开发仓库当作安装目录。安装前已有旧版时走下方迁移流程。

首次安装可从[最新正式版](https://github.com/jiayuxiaochaoren/saas-ui-composer/releases/latest)下载 `saas-ui-composer.json` 和同一版本的 `saas-ui-composer.zip`。确认版本、官方仓库、字节数和 SHA-256 与清单一致后再解压。先在临时目录检查顶层 `saas-ui-composer/` 和其中的 `SKILL.md`，把整个目录放到目标位置。检查文件时不运行未经验证的脚本。打开新会话确认加载路径。

在目标项目中执行下列命令。把 `S` 替换成实际安装路径。版本管理只用 Python 3.9+ 标准库，Windows 可用 `python`。

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/saas-ui-composer"
python3 -B "$S/scripts/versions.py" status
python3 -B "$S/scripts/versions.py" check
```

`installed` 是本机安装版本，`version` 是当前项目生效版本，`active` 指向本次读取的文件夹。`check` 立即查询正式版，`status` 仅读本地。自动检查随技能使用以及已安装的编排、组件命令触发，无需常驻进程。未锁定时，每个安装成功查询后 24 小时内不再自动查询，网络失败后等待 1 小时。缓存保存在本机。GitHub 只收到固定的公开版本请求，不附带简报、项目文件或路径。设置 `SAAS_UI_COMPOSER_OFFLINE=1` 可禁用这些请求。

## 确认与升级

1. 运行 `update` 查看当前版本、目标版本、发行说明链接和校验值。告知用户安装位置、版本差异和项目锁。授权必须对应本次目标版本，提示、检查或下载清单都不算授权。若用户已明确授权该版本，不重复询问。
2. 仅在用户确认后，将下方示例版本替换为已确认的正式版本。再次获取最新版，期间若有新版本，放弃本次升级，报告变化。
3. 成功后核对 `status`、`VERSION` 和组件清单，报告备份编号及路径。版本管理脚本会先校验新包，再备份旧目录并切换，切换校验失败会尝试还原。保留 `config.local.json` 和 `local/`，其他手工改过的文件随完整备份保存，按需合并。遇到符号链接、权限或校验异常时停止，保留原始目录。

```sh
python3 -B "$S/scripts/versions.py" update
# 仅在确认 v1.5.0 后执行
python3 -B "$S/scripts/versions.py" update --confirm v1.5.0
python3 -B "$S/scripts/versions.py" status
node "$S/scripts/library.js" list
```

### 旧版迁移

v1.4.0 及更早的本地副本需要一次主动迁移。从最新正式版下载并校验，解压在独立临时目录中。`NEW` 指向临时目录中的新版 `saas-ui-composer` 文件夹，`S` 指向旧安装。用新版脚本的 `--target` 管理旧副本。旧版无法识别时显示 `legacy`，不猜测版本。以下第二条命令只在确认后执行。

```sh
python3 -B "$NEW/scripts/versions.py" update --target "$S"
python3 -B "$NEW/scripts/versions.py" update --target "$S" --confirm v1.5.0
```

## 项目版本锁

用户要求锁定时，在项目根运行 `lock`。锁文件 `saas-ui-composer.lock.json` 只记录版本和文件内容摘要，可以提交给团队。解析会从当前目录向上查找到最近的 Git 仓库根，无 Git 时在指定目录创建。项目在本机使用独立快照，个人配置不进入快照。已锁定项目跳过自动联网，不允许直接升级或回滚。要升级个人安装又保留锁，请在未锁定的目录操作。

```sh
python3 -B "$S/scripts/versions.py" lock --project .
python3 -B "$S/scripts/versions.py" status --project .
```

找不到匹配快照时不自动换版。执行 `restore-lock` 查看所需版本，确认后用 `restore-lock --confirm v1.5.0` 恢复到本机快照，优先使用匹配的本地安装，否则获取指定的正式版。自定义版本须在本机提供相同内容，正式包摘要不一致时停止。解锁用 `unlock` 查看目标文件，确认后用 `unlock --confirm v1.5.0`。两处版本均应换成实际锁定版本。解锁只移除对应锁文件，项目随后使用当前安装版。如需更换项目锁，确认目标后先解锁再锁定。

## 备份与回滚

```sh
python3 -B "$S/scripts/versions.py" backup
python3 -B "$S/scripts/versions.py" backups
# 先将 BACKUP_ID 设为用户确认的备份编号
python3 -B "$S/scripts/versions.py" rollback --confirm "$BACKUP_ID"
```

`backup` 可主动备份。回滚前列出版本和备份编号，确认具体备份后再执行。回滚也会先备份当前安装，可以反向恢复。回到不包含管理脚本的旧版后，可从新版安装包临时目录执行 `backups --target "$S"` 和 `rollback --target "$S" --confirm "$BACKUP_ID"`。此类旧版无法自动检查或解析项目锁，回滚前说明影响。

如果当前安装的 `VERSION` 或 `SKILL.md` 已损坏，先从校验过的新版临时目录执行 `backups --target "$S"`。确认备份编号后，把对应备份中的 `saas-ui-composer/` 复制到新的临时目录，用新版 `versions.py backup --target` 对副本生成摘要，与原备份记录的 `sha256` 和版本逐一核对。全部吻合且用户确认恢复后，移走并保留损坏目录，再将已验证的副本放回原安装位置。不要覆盖唯一备份。

备份与快照保存在 `${CODEX_HOME:-$HOME/.codex}/saas-ui-composer/` 下，分别位于 `backups/` 和 `snapshots/`。不主动删除。备份可能包含本地配置，不要随项目上传。
