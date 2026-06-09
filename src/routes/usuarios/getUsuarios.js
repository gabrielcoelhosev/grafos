export async function getUsuarios(
    request,
    response
){
    return response.status(200).send({
        dados: 'resultado do get usuarios'
    })
}