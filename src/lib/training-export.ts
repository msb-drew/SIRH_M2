export function trainingExportOptions(params:Record<string,string>){
 const legacy=['pdf','csv'].includes(params.format);
 const filters={...params};if(legacy)delete filters.format;
 return {filters,filetype:params.filetype==='pdf'||legacy&&params.format==='pdf'?'pdf':'csv'};
}
