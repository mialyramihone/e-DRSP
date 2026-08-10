<?php


namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDemandeCongeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'statut' => 'required|in:Approuvée,Refusée,En attente',
            
            'motifRefus' => 'required_if:statut,Refusée|string|max:2000',
        ];
    }

    public function messages(): array
    {
        return [
            'motifRefus.required_if' => "Le rejet d'une demande de congé doit être justifié par écrit (art. 7, al. 2 du décret n°2004-812).",
        ];
    }
}