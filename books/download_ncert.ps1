$baseUrl = 'https://ncert.nic.in/pdf/publication/exemplarproblem/classXII/mathematics/'
$dest = 'F:\atul\choco-main\books\NCERT_Exemplar_Class12_Mathematics'

New-Item -ItemType Directory -Force -Path $dest | Out-Null

$files = @(
    @{ name = 'Unit01_Relations_And_Functions.pdf';           file = 'leep201.pdf' },
    @{ name = 'Unit02_Inverse_Trigonometric_Functions.pdf';   file = 'leep202.pdf' },
    @{ name = 'Unit03_Matrices.pdf';                          file = 'leep203.pdf' },
    @{ name = 'Unit04_Determinants.pdf';                      file = 'leep204.pdf' },
    @{ name = 'Unit05_Continuity_And_Differentiability.pdf';  file = 'leep205.pdf' },
    @{ name = 'Unit06_Application_Of_Derivatives.pdf';        file = 'leep206.pdf' },
    @{ name = 'Unit07_Integrals.pdf';                         file = 'leep207.pdf' },
    @{ name = 'Unit08_Application_Of_Integrals.pdf';          file = 'leep208.pdf' },
    @{ name = 'Unit09_Differential_Equations.pdf';            file = 'leep209.pdf' },
    @{ name = 'Unit10_Vector_Algebra.pdf';                    file = 'leep210.pdf' },
    @{ name = 'Unit11_Three_Dimensional_Geometry.pdf';        file = 'leep211.pdf' },
    @{ name = 'Unit12_Linear_Programming.pdf';                file = 'leep212.pdf' },
    @{ name = 'Unit13_Probability.pdf';                       file = 'leep213.pdf' },
    @{ name = 'Design_Of_Question_Paper_Set_I.pdf';           file = 'leep214.pdf' },
    @{ name = 'Design_Of_Question_Paper_Set_II.pdf';          file = 'leep215.pdf' },
    @{ name = 'Answers.pdf';                                  file = 'leep216.pdf' }
)

$total = $files.Count
$i = 0

foreach ($f in $files) {
    $i++
    $url  = $baseUrl + $f.file
    $out  = Join-Path $dest $f.name
    Write-Host "[$i/$total] Downloading: $($f.name) ..."
    try {
        Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing -TimeoutSec 90
        $size = (Get-Item $out).Length
        Write-Host "        OK  ($size bytes)"
    } catch {
        Write-Host "        FAILED: $($_.Exception.Message)"
    }
}

Write-Host ""
Write-Host "All done! Files saved to: $dest"
