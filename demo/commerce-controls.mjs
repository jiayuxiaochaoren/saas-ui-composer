// Markup from SONO's controls, orders, table and receipt. The host owns query
// state, page boundaries, permissions, modal focus and notification lifetime.
export function control(id, p = {}, { esc, icon, button, render }) {
  const name = label => `aria-label="${esc(label)}" title="${esc(label)}"`;
  const disabled = flag => flag ? " disabled" : "";
  const attr = (key, value) => value == null ? "" : ` ${key}="${esc(value)}"`;
  const formAttrs = attr("name",p.name) + attr("form",p.form) + (p.required ? " required" : "");
  const act = (value,row) => attr("data-act",typeof value==="function" ? value(row) : value);
  const primary = action => action?.action && action.label
    ? button(action.action, action.value ?? 0, esc(action.label), 'class="lime"' + disabled(p.disabled || action.disabled))
    : "";

  switch (id) {
    case "ui-search": {
      const { id = "query", label = "搜索", value = "", placeholder = p.label ? "搜索" + label : label } = p;
      return `<label>${icon("magnifying-glass", 17)}<input type="search" id="${esc(id)}" aria-label="${esc(label)}" placeholder="${esc(placeholder)}" value="${esc(value ?? "")}"${formAttrs}${disabled(p.disabled)}></label>`;
    }

    case "ui-select": {
      const { id = "choice", label = "筛选", choices = [], all, value } = p;
      const options = choices.map((choice, i) => typeof choice === "object" && choice !== null
        ? choice : { value: i, label: choice });
      if (all != null) options.unshift({ value: -1, label: all });
      const items = options.map(option => {
        const selected = String(value) === String(option.value) ? " selected" : "";
        return `<option value="${esc(option.value)}"${selected}${disabled(option.disabled)}>${esc(option.label)}</option>`;
      }).join("");
      return `<select id="${esc(id)}" aria-label="${esc(label)}"${formAttrs}${disabled(p.disabled || !options.length)}>${items}</select>`;
    }

    case "ui-field": {
      const kind=p.type || "text";
      const type=["quantity","money"].includes(kind) ? "number" : kind;
      if (!["text","number","date","email","tel","url","time"].includes(type))
        throw new TypeError("不支持的字段类型 " + kind);
      const attrs=formAttrs+attr("id",p.id)+attr("placeholder",p.placeholder)+attr("autocomplete",p.autocomplete)
        +attr("min",p.min)+attr("max",p.max)+attr("step",p.step ?? (kind==="money" ? 0.01 : undefined))
        +attr("maxlength",p.maxLength)+attr("pattern",p.pattern)+disabled(p.disabled)+(p.readOnly?" readonly":"");
      // Native value stays in display units, even while the user is editing.
      // Only the submitted FormData copy may opt in to integer minor units.
      const asCents=kind==="money" && p.submitUnit==="cents";
      const label=p.label??p.name??"输入";
      return `<label class="orbit-field"><span>${esc(label)}</span><input type="${type}" data-kind="${esc(kind)}"${asCents?' data-to-cents=""':""}${attrs} value="${esc(p.value??"")}"></label>`;
    }

    case "ui-matrix": {
      const dims=p.dimensions||[], label=p.label||"分项数量";
      if(!Array.isArray(dims)) throw new TypeError("dimensions 需要数组");
      const edit=p.editable && !p.readOnly;
      const compare=p.compare || dims.some(d=>d.requiredQty!==undefined || d.availableQty!==undefined);
      if(compare && edit) throw new TypeError("需求核对为只读，请将实发数量放到独立编辑组");
      const names=new Set();
      const cells=dims.map(d=>{
        const key=d.name??d.key;
        if(edit && (!key || names.has(String(key)))) throw new TypeError("可编辑维度需要唯一字段名");
        names.add(String(key));
        if(compare) {
          const {requiredQty:need,availableQty:available}=d;
          if(![need,available].every(x=>Number.isFinite(x)&&x>=0) || !(d.label??key))
            throw new TypeError("每项需要维度名称和非负的 requiredQty、availableQty");
          const short=need>available;
          const gap=Number(Math.abs(need-available).toPrecision(12));
          const unit=esc(d.unit??p.unit??"");
          return `<div data-shortage="${short}"><span>${esc(d.label??key)}</span><strong>需求 ${esc(need)}${unit}</strong><span>可用 ${esc(available)}${unit}</span><small>${short?"缺口 "+gap+unit:"满足"}</small></div>`;
        }
        if(!edit) return `<div><span>${esc(d.label??key??"")}</span><strong>${esc(d.value??"—")}</strong></div>`;
        return render("ui-field",{min:p.min??0,max:p.max,step:p.step??1,required:p.required,form:p.form,
          ...d,type:"quantity",name:key,disabled:p.disabled||d.disabled});
      }).join("");
      const grid=`<div class="orbit-cells">${cells}</div>`;
      if(!edit) return `<div class="orbit-matrix" role="group" aria-label="${esc(label)}">${grid}</div>`;
      return `<fieldset class="orbit-matrix"${attr("data-min-total",p.minTotal)}${attr("data-max-total",p.maxTotal)}${disabled(p.disabled)}><legend>${esc(label)}</legend>${grid}<output aria-live="polite"></output></fieldset>`;
    }

    case "ui-actions": {
      const items=(p.actions||[]).filter(a=>a && a.action && a.label && a.visible!==false && a.authorized!==false && (!p.readOnly || a.readOnly===true));
      const buttons=items.map(a=>button(a.action,a.value??p.value??"",esc(a.label),
        (a.primary?'class="lime"':"")+(a.readOnly===true?' data-navigation=""':"")+act(a.act,a)
        +disabled(p.disabled||p.busy||a.disabled))).join("");
      if(!buttons) return "";
      return `<div class="orbit-actions" role="group" aria-label="${esc(p.label??"可用操作")}" aria-busy="${!!p.busy}">${buttons}</div>`;
    }

    case "ui-segment": {
      const { action = "select", label, items = [], value } = p;
      const group = label ? ` role="group" aria-label="${esc(label)}"` : "";
      const buttons = items.map(item => {
        const pressed = String(value) === String(item.value);
        const symbol = item.icon && /^[a-z0-9-]+$/i.test(item.icon) ? icon(item.icon, 17) : "";
        const attrs = `aria-pressed="${pressed}"` + (symbol ? " " + name(item.label) : "") + disabled(p.disabled || item.disabled);
        return button(action, item.value, symbol || esc(item.label), attrs);
      }).join("");
      return `<div class="segment"${group}>${buttons}</div>`;
    }

    case "ui-filters": {
      const { search, select, chips = [], resetLabel = "重置" } = p;
      const field = (type, props) => props ? render(type, { ...props, disabled: p.disabled || props.disabled }) : "";
      const clear = chips.map(chip => button("clear", chip.value, esc(chip.label) + icon("x", 14),
        name(chip.ariaLabel ?? "移除" + chip.label + "筛选") + disabled(p.disabled || chip.disabled))).join("");
      const reset = resetLabel ? button("reset", 0, esc(resetLabel), disabled(p.disabled)) : "";
      return `<div class="order-filters">${field("ui-search", search)}${field("ui-select", select)}${clear}${reset}</div>`;
    }

    case "ui-status": {
      const tone = /^[012]$/.test(p.stage) ? " s" + p.stage : "";
      return `<span class="stage${tone}">${esc(p.label ?? "—")}</span>`;
    }

    case "ui-table": {
      if(p.view && p.view!=="table") return workflow(p,{esc,button,render,attr,act,disabled,primary});
      const { rows = [], columns = [], rowKey = "id", label = "明细", empty = "暂无数据" } = p;
      if (!columns.length || (!rows.length && p.keepHeaders===false)) {
        return `<div class="no-orders"><h2>${esc(empty)}</h2>${primary(p.emptyAction)}</div>`;
      }
      const css = cls => cls ? ` class="${esc(cls)}"` : "";
      const headers = columns.map(col => {
        const aria = col.ariaLabel ? ` aria-label="${esc(col.ariaLabel)}"` : "";
        const sortable=col.sortable && col.key!=null;
        const active=sortable && p.sort?.key===col.key;
        const order=active ? (p.sort.direction==="desc"?"descending":"ascending") : "none";
        const title=esc(col.label??"");
        return `<th${css(col.headerClass ?? col.className)}${aria}${sortable?attr("aria-sort",order):""}>${sortable?button("sort",col.key,title+(!active?"":order==="ascending"?" ↑":" ↓"),disabled(p.disabled)):title}</th>`;
      }).join("");
      const entries = p.brief ? rows.slice(0, 6) : rows;
      let group;
      const lines = entries.map((row, index) => {
        const key = typeof rowKey === "function" ? rowKey(row) : row[rowKey];
        const keyed = key != null && key !== "";
        const valueOf=v=>typeof v==="function"?v(row,index):v;
        const next=p.groupBy!=null?(typeof p.groupBy==="function"?p.groupBy(row):row[p.groupBy]):null;
        const groupTitle=next!=null && (index===0||group!==next)
          ? `<tr class="orbit-group"><th colspan="${columns.length}">${esc(next)}</th></tr>` : "";
        group=next;
        const cells = columns.map(col => {
          // Only explicit *HTML callbacks can supply markup. Plain fields and
          // text formatters are always escaped, including the action column.
          let html;
          if (typeof col.renderHTML === "function") html = col.renderHTML(row, index, { esc, icon, render });
          else {
            const val=typeof col.text==="function"?col.text(row,index):row[col.key];
            const data=col.props ? valueOf(col.props) : val;
            if(col.kind==="status")html=render("ui-status",typeof data==="object" && data!=null?data:{label:data});
            else if(col.kind==="matrix")html=render("ui-matrix",{...data,editable:false});
            else if(col.kind==="actions")html=keyed?render("ui-actions",{...data,value:key,disabled:p.disabled||data?.disabled,readOnly:p.readOnly||data?.readOnly}):"";
            else if(col.kind==="entity")html=`<span class="orbit-entity">${col.pictureHTML?.(row,index,{esc})??""}<span>${esc(data?.name??val??"—")}${data?.description!=null?"<small>"+esc(data.description)+"</small>":""}</span></span>`;
            else if(col.kind==="amount" && typeof val==="number" && Number.isFinite(val))html=esc(val.toLocaleString(col.locale||"zh-CN",{...(col.currency?{style:"currency",currency:col.currency}:{}),...col.format}) + (col.unit?" "+col.unit:""));
            else html=esc(val??"—");
          }
          if (keyed && col.action && col.kind!=="actions") html = button(col.action, key, html, act(col.act,row)+disabled(p.disabled || valueOf(col.disabled)));
          const mobile=p.mobileLabels ? attr("data-label",col.mobileLabel??col.label??col.ariaLabel??"") : "";
          return `<td${css(col.className)}${mobile}>${html ?? ""}</td>`;
        }).join("");
        const attrs=keyed ? attr("data-id",key)+(!p.disabled?act(p.rowAct,row):"") : "";
        return `${groupTitle}<tr${attrs}>${cells}</tr>`;
      }).join("");
      const noRows=`<tr><td class="no-orders" colspan="${columns.length}">${esc(empty)}${primary(p.emptyAction)}</td></tr>`;
      return `<table aria-label="${esc(label)}"><thead><tr>${headers}</tr></thead><tbody>${lines||noRows}</tbody></table>`;
    }

    case "ui-detail": {
      const { item, titleStatus, fields = [], title, note } = p;
      const status = props => props ? render("ui-status", props) : "";
      const content = [];
      if (title != null || item || fields.length || note || p.bodyHTML || p.primary || p.related || p.actions || p.matrix) {
        const badge = titleStatus ? " " + status(titleStatus) : "";
        const close = p.hideClose?"":button("close", 0, icon("x", 18), name("关闭")+act(p.closeAct));
        content.push(`<div class="headline"><h2 id="${esc(p._orbitPrefix??"")}receipt-title">${esc(title ?? "详情")}${badge}</h2>${close}</div>`);
        if (item) {
          const picture = typeof item.pictureHTML === "function" ? item.pictureHTML() : "";
          const description = item.description ? `<small>${esc(item.description)}</small>` : "";
          content.push(`<div class="order-item">${picture}<div><b>${esc(item.name ?? "")}</b>${description}</div>${status(item.status)}</div>`);
        }
        if (fields.length) {
          const pairs = fields.map(([key, value]) => `<div><dt>${esc(key)}</dt><dd>${esc(value ?? "—")}</dd></div>`);
          content.push(`<dl>${pairs.join("")}</dl>`);
        }
        if (p.matrix) content.push(render("ui-matrix",{...p.matrix,readOnly:p.readOnly||p.matrix.readOnly}));
        if (p.related?.length) content.push(render("ui-actions",{region:p.relatedRegion,label:p.relatedLabel||"关联记录",
          actions:p.related.map(a=>({...a,action:"related",readOnly:true})),readOnly:true,disabled:p.disabled}));
        if (typeof p.bodyHTML === "function") content.push(p.bodyHTML());
        if (note) content.push(`<p>${esc(note)}</p>`);
        if (p.actions?.length) content.push(render("ui-actions",{region:p.actionsRegion,actions:p.actions,readOnly:p.readOnly,busy:p.busy,disabled:p.disabled,value:p.value}));
        else if (!p.readOnly) content.push(primary(p.primary));
        if(p.receipt!=null) content.push(`<p role="status">${esc(p.receipt)}</p>`);
      }
      const inner = content.join("");
      if(p.embedded) return `<section class="orbit-detail">${inner}</section>`;
      return p.inner ? inner : `<dialog ${p._orbitPrefix?'data-orbit-part="receipt"':'id="receipt"'} aria-labelledby="${esc(p._orbitPrefix??"")}receipt-title">${inner}</dialog>`;
    }

    case "ui-feedback":
      return `<div ${p._orbitPrefix?'data-orbit-part="feedback"':'id="feedback"'} role="status">${esc(p.text ?? "")}</div>`;

    default:
      throw new RangeError("未知控件 " + id);
  }
}

// These are alternate views of a keyed collection. They share the same nested
// controls, permissions and events as table cells, without inventing new IDs.
function workflow(p,{esc,button,render,attr,act,disabled,primary}) {
  const {view,rows=[],rowKey="id",label="记录",empty="暂无数据"}=p;
  if(!["gallery","queue","picking","timeline"].includes(view))
    throw new RangeError("不支持的集合视图 "+view);
  const keys=new Set();
  const compact=p.layout==="compact" || p.density==="compact";
  const entries=rows.map((r,i)=>{
    if(r.visible===false || r.authorized===false)return "";
    const key=typeof rowKey==="function"?rowKey(r):r[rowKey];
    if(key==null || key==="" || keys.has(String(key))) throw new TypeError("每条记录需要唯一且稳定的行键");
    keys.add(String(key));
    const locked=p.disabled || r.disabled;
    const readOnly=p.readOnly || r.readOnly;
    const picture=(r.pictureHTML??p.pictureHTML)?.(r,i,{esc});
    if(view==="gallery" && !picture)throw new TypeError("图片目录需要 pictureHTML");
    if(view==="timeline" && (r.time==null || r.time===""))throw new TypeError("事件需要 time");
    if(view==="picking" && !r.dimensions?.length)throw new TypeError("需求核对需要 dimensions");
    const status=r.status==null?"":render("ui-status",{region:r.statusRegion??p.statusRegion,
      ...(typeof r.status==="object"?r.status:{label:r.status})});
    const actions=render("ui-actions",{actions:r.actions,region:r.actionsRegion??p.actionsRegion,
      value:key,readOnly,busy:p.busy||r.busy,disabled:locked});
    if(view==="queue" && !status && !actions)return "";
    const matrix=r.dimensions?.length?render("ui-matrix",{dimensions:r.dimensions,unit:r.unit??p.unit,
      label:r.matrixLabel??p.matrixLabel,compare:view==="picking",region:r.matrixRegion??p.matrixRegion}):"";
    const fields=(r.fields||[]).map(([key,value])=>
      `<div><dt>${esc(key)}</dt><dd>${esc(value??"—")}</dd></div>`).join("");
    const title=esc(r.title??r.name??key);
    const go=p.rowAct || p.rowAction ? button(p.rowAction||"open",key,title,
      'class="orbit-open"'+act(p.rowAct,r)+disabled(locked)+(readOnly?' data-navigation=""':"")):title;
    const time=r.time==null?"":`<time>${esc(r.time)}</time>`;
    const media=picture?`<span class="orbit-picture">${picture}</span>`:"";
    const details=r.description==null?"":`<small>${esc(r.description)}</small>`;
    return `<div class="orbit-record" role="listitem" data-id="${esc(key)}">
      ${time}<div class="orbit-identity">${media}<div><b>${go}</b>${details}</div>${status}</div>
      ${fields?"<dl>"+fields+"</dl>":""}${matrix}${actions}</div>`;
  }).join("");
  const fallback=`<div class="no-orders" role="status">${esc(empty)}${p.readOnly?"":primary(p.emptyAction)}</div>`;
  return `<div class="orbit-workflow" data-view="${view}" data-layout="${compact?"compact":"auto"}"${entries?attr("role","list")+attr("aria-label",label):""}>${entries||fallback}</div>`;
}
