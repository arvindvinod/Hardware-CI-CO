# reverses the input string, returns string.
def reverse(inp): 
    char_list = [*inp]
    reverse_char_list = char_list[::-1]
    reversed = ''.join(reverse_char_list)
    return reversed

# Shifts the string text by N in direction D and returns string.
def shift(text, N, D):
    char_list_ord = list(text.encode('ascii'))
    char_list_new_ord = [x + N * D for x in char_list_ord] # if it is bigger thn 127, then add the 
    new_ord_mod_list = [(x - 34) % 93 + 34 for x in char_list_new_ord] # 126 - 34 + 1 = 93 values. so we have to get 93 modulo.
    new_list = [chr(x) for x in new_ord_mod_list]
    return ''.join(new_list)

# encrypt input text.
def encrypt(inputText, N, D):
    reversed_text = reverse(inputText)
    encryptedText = shift(reversed_text, N, D)
    return encryptedText

# decrypt input text.
def decrypt(encryptedText, N, D):
    return encrypt(encryptedText, N, (-1) * D) 
# Note: noramlly reverse should be done second and shift should be done first; however, their order does not alter the result, so I only used the encrypt function.
