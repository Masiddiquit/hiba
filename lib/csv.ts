/** Quote all fields and neutralize spreadsheet formula prefixes, including phones. */
export function csvCell(value:unknown){const s=String(value??'');return '"'+(/^[\s]*[=+@-]/.test(s)?"'"+s:s).replaceAll('"','""')+'"';}
