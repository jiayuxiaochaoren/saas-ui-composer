// Markup from SONO's controls, orders, table and receipt. The host owns query
// state, page boundaries, permissions, modal focus and notification lifetime.
function tableCanRead(item) {
  return item && item.visible!==false && item.authorized!==false && item.readable!==false && !item.hidden;
}

export function control(id, p = {}, { esc, icon, button, render }) {
  const name = label => `aria-label="${esc(label)}" title="${esc(label)}"`;
  const disabled = flag => flag ? " disabled" : "";
  const attr = (key, value) => value == null ? "" : ` ${key}="${esc(value)}"`;
  const formAttrs = attr("name",p.name) + attr("form",p.form) + (p.required ? " required" : "");
  const act = (value,row) => attr("data-act",typeof value==="function" ? value(row) : value);
  const visible = part => part && part.visible!==false && part.authorized!==false;
  const primary = action => visible(action) && action.action && action.label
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
      const chosen = p.multiple && Array.isArray(value) ? value.map(String) : [String(value)];
      const items = options.map(option => {
        const selected = chosen.includes(String(option.value)) ? " selected" : "";
        return `<option value="${esc(option.value)}"${selected}${disabled(option.disabled)}>${esc(option.label)}</option>`;
      }).join("");
      const select = `<select id="${esc(id)}" aria-label="${esc(label)}"${formAttrs}${p.multiple?" multiple":""}${disabled(p.disabled || !options.length)}>${items}</select>`;
      if (!p.enhanced) return select;
      const media = options.map(o=>`<template><span class="oe-copy">${typeof o.pictureHTML==="function"?o.pictureHTML(o,{esc}):""}<span><b>${esc(o.label)}</b>${o.description?`<small>${esc(o.description)}</small>`:""}</span></span></template>`).join("");
      return `<div class="oe-editor oe-choice${p.showLabel?" orbit-field":""}" data-oe="select"${p.searchable?" data-search":""}${attr("data-placeholder",p.placeholder)}>${p.showLabel?`<span>${esc(label)}</span>`:""}${select}${media}<small class="oe-error" aria-live="polite"></small></div>`;
    }

    case "ui-field": {
      const kind=p.type || "text";
      if (kind==="date-range") {
        if (!p.name || !p.endName || p.name===p.endName) throw new TypeError("日期范围需要不同的 name 与 endName");
        const pair=Array.isArray(p.value)?p.value:[p.value,p.endValue];
        const start=control(id,{...p,type:"date",value:pair[0],label:p.label??"开始日期",enhanced:true},{esc});
        const end=control(id,{...p,type:"date",id:p.endId,name:p.endName,value:pair[1],label:p.endLabel??"结束日期",enhanced:true},{esc});
        return `<div class="oe-range">${start}${end}</div>`;
      }
      const type=["quantity","money"].includes(kind) ? "number" : kind;
      if (!["text","number","date","email","tel","url","time","datetime-local"].includes(type))
        throw new TypeError("不支持的字段类型 " + kind);
      const attrs=formAttrs+attr("id",p.id)+attr("placeholder",p.placeholder)+attr("autocomplete",p.autocomplete)
        +attr("min",p.min)+attr("max",p.max)+attr("step",p.step ?? (kind==="money" ? 0.01 : undefined))
        +attr("maxlength",p.maxLength)+attr("pattern",p.pattern)+disabled(p.disabled)+(p.readOnly?" readonly":"");
      // Native value stays in display units, even while the user is editing.
      // Only the submitted FormData copy may opt in to integer minor units.
      const asCents=kind==="money" && p.submitUnit==="cents";
      const label=p.label??p.name??"输入";
      if (p.enhanced) {
        const prefix=p.prefix??"";
        return `<div class="orbit-field oe-editor" data-oe="${esc(kind)}"><span>${esc(label)}</span><div class="oe-shell">${prefix?`<span aria-hidden="true">${esc(prefix)}</span>`:""}<input type="${type}" aria-label="${esc(label)}" data-kind="${esc(kind)}"${asCents?' data-to-cents=""':""}${attrs} value="${esc(p.value??"")}">${p.unit?`<span>${esc(p.unit)}</span>`:""}</div><small class="oe-error" aria-live="polite"></small></div>`;
      }
      return `<label class="orbit-field"><span>${esc(label)}</span><input type="${type}" data-kind="${esc(kind)}"${asCents?' data-to-cents=""':""}${attrs} value="${esc(p.value??"")}"></label>`;
    }

    case "ui-matrix": {
      const source=p.dimensions||[], label=p.label||"分项数量";
      if(!Array.isArray(source)) throw new TypeError("dimensions 需要数组");
      const dims=source.filter(visible);
      if(!visible(p) || source.length && !dims.length)return "";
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
          enhanced:p.enhanced,...d,type:"quantity",name:key,disabled:p.disabled||d.disabled});
      }).join("");
      const grid=`<div class="orbit-cells">${cells}</div>`;
      if(!edit) return `<div class="orbit-matrix" role="group" aria-label="${esc(label)}">${grid}</div>`;
      return `<fieldset class="orbit-matrix"${attr("data-min-total",p.minTotal)}${attr("data-max-total",p.maxTotal)}${disabled(p.disabled)}><legend>${esc(label)}</legend>${grid}<output aria-live="polite"></output></fieldset>`;
    }

    case "ui-actions": {
      if(!visible(p))return "";
      const items=(p.actions||[]).filter(a=>visible(a) && a.label && (a.action || a.type==="submit") &&
        (a.type==="submit" ? !p.readOnly && !a.readOnly : !p.readOnly || a.readOnly===true));
      const buttons=items.map(a=>{
        const attrs=(a.primary?' class="lime"':"")+attr("form",a.form??p.form)+disabled(p.disabled||p.busy||a.disabled);
        // Native submission has exactly one owner. In particular do not also
        // send a delegated click request or intercept constraint validation.
        if(a.type==="submit")return `<button type="submit"${attrs}${attr("name",a.name)}${attr("value",a.value??a.action)}>${esc(a.label)}</button>`;
        const summary=a.description==null?"":`<small>${esc(a.description)}</small>`;
        const status=visible(a.status)?render("ui-status",a.status):"";
        const content=summary||status?`<span><b>${esc(a.label)}</b>${summary}</span>${status}`:esc(a.label);
        return button(a.action,a.value??p.value??"",content,attrs+(a.readOnly===true?' data-navigation=""':"")+act(a.act,a));
      }).join("");
      if(!buttons) return "";
      return `<div class="orbit-actions" role="group" aria-label="${esc(p.label??"可用操作")}" aria-busy="${!!p.busy}">${buttons}</div>`;
    }

    case "ui-segment": {
      const { action = "select", label, items = [], value } = p;
      const group = label ? ` role="group" aria-label="${esc(label)}"` : "";
      if (p.variant === "counts") {
        // A missing count is not zero. Omit the entire scale if its denominator is unknown.
        const options = items.filter(tableCanRead);
        const known = n => Number.isSafeInteger(n) && n >= 0;
        const total = options.reduce((sum, item) => known(item.count) ? sum + item.count : NaN, 0);
        const scale = known(total) && total > 0;
        const steps = scale && total <= 20 ? ` style="--steps:${total}"` : "";
        const cards = options.map(item => {
          const active = String(value) === String(item.value);
          const count = known(item.count) ? item.count.toLocaleString("zh-CN") : "—";
          const color = typeof item.color === "string" && /^(?:#[a-f\d]{3}(?:[a-f\d]{3})?|var\(--[\w-]+\))$/i.test(item.color)
            ? item.color : "var(--accent)";
          const symbol = item.icon && /^[a-z0-9-]+$/i.test(item.icon) ? icon(item.icon, 20) : "";
          const attrs = `aria-pressed="${active}" style="--count-color:${color}"` + disabled(p.disabled || p.readOnly || item.disabled);
          const track = scale ? `<span class="count-track" aria-hidden="true" style="--share:${item.count / total * 100}%"></span>` : "";
          return button(action, item.value, `<span class="count-label">${symbol}${esc(item.label)}</span><strong data-o-value>${count}</strong>${track}`, attrs);
        }).join("");
        return `<div class="segment" data-variant="counts"${group}${steps}>${cards}</div>`;
      }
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
      const field = (type, props) => props ? render(type, { enhanced:p.enhanced, ...props, disabled: p.disabled || props.disabled }) : "";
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
      if(!tableCanRead(p))return "";
      if(p.view && p.view!=="table") return workflow(p,{esc,button,render,attr,act,disabled,primary});
      const { rowKey = "id", label = "明细", empty = "暂无数据" } = p;
      const rows=(p.rows??[]).filter(tableCanRead),columns=(p.columns??[]).filter(tableCanRead);
      const external=p.sortMode==="external";
      const emptyButton=()=>p.readOnly?"":primary(p.emptyAction);
      if (!columns.length || (!rows.length && p.keepHeaders===false)) {
        return `<div class="no-orders"><h2>${esc(empty)}</h2>${emptyButton()}</div>`;
      }
      const css = cls => cls ? ` class="${esc(cls)}"` : "";
      const headers = columns.map(col => {
        const aria = col.ariaLabel ? ` aria-label="${esc(col.ariaLabel)}"` : "";
        const sortable=col.sortable && col.key!=null && !external;
        const active=(sortable || external && col.key!=null) && p.sort?.key===col.key;
        const order=active ? (p.sort.direction==="desc"?"descending":"ascending") : "none";
        const title=esc(col.label??"");
        return `<th${css(col.headerClass ?? col.className)}${aria}${sortable||active?attr("aria-sort",order):""}>${sortable?button("sort",col.key,title+(!active?"":order==="ascending"?" ↑":" ↓"),disabled(p.disabled||p.readOnly)):title}</th>`;
      }).join("");
      // Mixed string/number keys share the same DOM representation. Keep
      // ambiguous records visible but never open a different matching row.
      const counts=new Map();
      const keys=rows.map(row=>{
        const key=typeof rowKey==="function"?rowKey(row):row[rowKey];
        if(!Number.isFinite(key) && !(typeof key==="string" && key.trim()))return null;
        counts.set(String(key),(counts.get(String(key))||0)+1);
        return key;
      });
      const entries = p.brief ? rows.slice(0, 6) : rows;
      let group;
      const lines = entries.map((row, index) => {
        const key=keys[index],keyed=key!=null && counts.get(String(key))===1;
        const locked=p.disabled||row.disabled, readOnly=p.readOnly||row.readOnly;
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
            else if(col.kind==="actions")html=keyed?render("ui-actions",{...data,value:key,disabled:locked||data?.disabled,readOnly:readOnly||col.readOnly||data?.readOnly}):"";
            else if(col.kind==="entity")html=`<span class="orbit-entity">${col.pictureHTML?.(row,index,{esc})??""}<span>${esc(data?.name??val??"—")}${data?.description!=null?"<small>"+esc(data.description)+"</small>":""}</span></span>`;
            else if(col.kind==="amount" && typeof val==="number" && Number.isFinite(val))html=esc(val.toLocaleString(col.locale||"zh-CN",{...(col.currency?{style:"currency",currency:col.currency}:{}),...col.format}) + (col.unit?" "+col.unit:""));
            else html=esc(val??"—");
          }
          // An arbitrary column action or delegated host command is not a
          // read permission. Keep the typed row key on the select path.
          const opens=col.readOnly===true || (col.readOnly!==false && ["open","detail","view","select"].includes(col.action));
          if (keyed && col.action && col.kind!=="actions" && (!readOnly || opens)) {
            const attrs=readOnly?' data-row-select=""':act(col.act,row);
            html=button(col.action,key,html,attrs+disabled(locked || valueOf(col.disabled)));
          }
          const mobile=p.mobileLabels ? attr("data-label",col.mobileLabel??col.label??col.ariaLabel??"")+(col.mobileSpan==="full"?attr("data-span","full"):"") : "";
          return `<td${css(col.className)}${mobile}>${html ?? ""}</td>`;
        }).join("");
        const attrs=keyed ? attr("data-id",key)+(!locked && !readOnly?act(p.rowAct,row):"") : "";
        return `${groupTitle}<tr${attrs}>${cells}</tr>`;
      }).join("");
      const noRows=`<tr><td class="no-orders" colspan="${columns.length}">${esc(empty)}${emptyButton()}</td></tr>`;
      // Reflow only a fully labelled, non-sortable table. Column actions
      // must remain available when the header is needed for sorting.
      const adaptive=p.mobileLayout==="adaptive";
      const reflow=(adaptive || p.mobileLayout==="records") && p.mobileLabels &&
        (external || !p.sort && !columns.some(c=>c.sortable)) &&
        columns.every(c=>String(c.mobileLabel??c.label??c.ariaLabel??"").trim());
      const layout=reflow?' data-mobile="records"'+(adaptive?' data-adaptive':""):'';
      return `<table${layout} aria-label="${esc(label)}"><thead><tr>${headers}</tr></thead><tbody>${lines||noRows}</tbody></table>`;
    }

    case "ui-detail": {
      if(!visible(p))return "";
      const { item, titleStatus, fields = [], title, note } = p;
      const status = props => visible(props) ? render("ui-status", props) : "";
      const portable = p.matrices || p.history || p.hideHeading || item?.act || item?.action;
      const content = [];
      if (title != null || item || fields.length || note || p.bodyHTML || p.primary || p.related || p.actions || p.matrix || portable) {
        const badge = titleStatus ? " " + status(titleStatus) : "";
        const close = p.hideClose?"":button("close", 0, icon("x", 18), name("关闭")+act(p.closeAct));
        if (!(p.embedded && p.hideHeading)) content.push(`<div class="headline"><h2 id="${esc(p._orbitPrefix??"")}receipt-title">${esc(title ?? "详情")}${badge}</h2>${close}</div>`);
        if (visible(item)) {
          const picture = typeof item.pictureHTML === "function" ? item.pictureHTML() : "";
          const description = item.description ? `<small>${esc(item.description)}</small>` : "";
          const text=esc(item.name ?? "");
          if(item.act||item.action)content.push(button(item.action||"open",item.value??p.value??"",
            `${picture}<span class="orbit-item-copy"><b>${text}</b>${description}</span>${status(item.status)}`,
            'class="order-item" data-navigation=""'+act(item.act,item)+disabled(p.disabled||p.busy||item.disabled)));
          else content.push(`<div class="order-item">${picture}<div><b>${text}</b>${description}</div>${status(item.status)}</div>`);
        }
        if (fields.length) {
          const pairs = fields.filter(visible).map(field=>{
            const [key,value]=Array.isArray(field)?field:[field.label,field.value];
            return `<div><dt>${esc(key)}</dt><dd>${esc(value ?? "—")}</dd></div>`;
          });
          if(pairs.length)content.push(`<dl>${pairs.join("")}</dl>`);
        }
        if (visible(p.matrix)) content.push(render("ui-matrix",{...p.matrix,readOnly:p.readOnly||p.matrix.readOnly}));
        const group=(label,html)=>html && label ? `<div class="orbit-record-group"><h3>${esc(label)}</h3>${html}</div>`:html;
        for(const matrix of (p.matrices||[]).filter(visible)){
          const dimensions=(matrix.dimensions||[]).filter(visible);
          if(dimensions.length)content.push(group(matrix.label,render("ui-matrix",{...matrix,dimensions,readOnly:true})));
        }
        const related=p.related?.length?render("ui-actions",{region:p.relatedRegion,label:p.relatedLabel||"关联记录",
          actions:p.related.filter(visible).map(a=>({...a,type:"button",action:"related",readOnly:true})),readOnly:true,disabled:p.disabled,busy:p.busy}):"";
        if(!portable)content.push(related);
        if (typeof p.bodyHTML === "function") content.push(p.bodyHTML());
        if (note) content.push(`<p>${esc(note)}</p>`);
        if (p.actions?.length) content.push(render("ui-actions",{region:p.actionsRegion,actions:p.actions,readOnly:p.readOnly,busy:p.busy,disabled:p.disabled,value:p.value}));
        else if (!p.readOnly) content.push(primary(p.primary));
        if(p.receipt!=null) content.push(`<p role="status">${esc(p.receipt)}</p>`);
        if(portable)content.push(group(p.relatedLabel,related||(p.relatedEmpty?`<small>${esc(p.relatedEmpty)}</small>`:"")));
        const history=(p.history||[]).filter(visible).map(row=>`<li><time>${esc(row.time??"")}</time><span>${esc(row.label??"")}</span></li>`).join("");
        if(history)content.push(group(p.historyLabel||"历史记录",`<ol class="orbit-history">${history}</ol>`));
      }
      const inner = content.join("");
      if(p.embedded) return `<section class="orbit-detail"${attr("data-record",p.value)}${portable?' data-portable=""':""}>${inner}</section>`;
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
    if(!tableCanRead(r))return "";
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
  const gallery=view==="gallery" && p.galleryLayout==="balanced" ? ' data-gallery="balanced"' : "";
  return `<div class="orbit-workflow" data-view="${view}" data-layout="${compact?"compact":"auto"}"${gallery}${entries?attr("role","list")+attr("aria-label",label):""}>${entries||fallback}</div>`;
}
