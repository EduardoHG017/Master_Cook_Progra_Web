@{
    # Configuración para PSScriptAnalyzer - Mastercook Academy DevOps
    # Desactivar advertencias de verbos no aprobados para mantener claridad semántica
    Rules = @{
        PSUseApprovedVerbs = @{
            Enable = $false
        }
    }
}